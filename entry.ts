const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { isSessionActive } from '../../shared/healthUtils.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json();
    const { session_id, query, doctor_name, doctor_id } = body;
    if (!session_id || !query) {
      return Response.json({ error: 'Session ID and query are required' }, { status: 400 });
    }

    // Verify the session
    const sessions = await db.asServiceRole.entities.AccessSession.filter({ id: session_id });
    if (!sessions || sessions.length === 0) {
      return Response.json({ error: 'Session not found' }, { status: 404 });
    }
    const session = sessions[0];

    const expectedDoctorId = doctor_id || 'doc_' + (doctor_name || '').toLowerCase().replace(/\s/g, '_');
    if (session.doctor_id !== expectedDoctorId) {
      return Response.json({ error: 'This session does not belong to you' }, { status: 403 });
    }

    if (!isSessionActive(session.expires_at)) {
      await db.asServiceRole.entities.AccessSession.update(session.id, { status: 'expired' });
      return Response.json({ error: 'Session has expired. Please request new consent.' }, { status: 403 });
    }

    // Load all health records
    const records = await db.asServiceRole.entities.HealthRecord.filter({ citizen_id: session.citizen_id });
    const recordsContext = JSON.stringify(records.map((r: any) => ({
      type: r.record_type,
      title: r.title,
      source: r.source_hospital,
      date: r.source_date,
      details: r.details,
      structured_data: r.structured_data
    })), null, 2);

    const prompt = `You are MedBridge, an AI clinical assistant operating inside India's ABHA system. A doctor has consent-based access to a patient's records and is asking a clinical question.

PATIENT: ${session.citizen_name} (Health ID: ${session.citizen_id})

COMPLETE HEALTH RECORDS:
${recordsContext}

DOCTOR'S QUESTION: ${query}

Answer the doctor's question by cross-referencing the patient's records. You MUST:
1. Check allergies, active medications, recent labs, diagnoses, and vitals as relevant to the question.
2. If there are conflicting records (e.g., one source says no allergy, another documents one), EXPLICITLY flag the contradiction and recommend confirming with the patient.
3. Classify the safety of the action the doctor is considering.
4. Cite which specific records informed your answer.

Return a JSON object:
{
  "safety_flag": "safe|caution|contraindicated|informational",
  "answer": "Your detailed clinical answer (2-4 paragraphs max)",
  "reasoning": "Step-by-step reasoning referencing specific records",
  "citations": [
    { "record_type": "...", "title": "...", "source": "...", "date": "...", "relevance": "Why this record matters" }
  ],
  "conflicts_noted": ["Any conflicts relevant to this question, or empty array"],
  "recommendation": "Clear actionable recommendation"
}

Be conservative: when records conflict or are ambiguous, default to caution and recommend confirming with the patient.`;

    const aiResponse = await db.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          safety_flag: { type: 'string' },
          answer: { type: 'string' },
          reasoning: { type: 'string' },
          citations: { type: 'array' },
          conflicts_noted: { type: 'array' },
          recommendation: { type: 'string' }
        }
      }
    });

    // Log the query
    await db.asServiceRole.entities.QueryLog.create({
      session_id: session.id,
      doctor_id: session.doctor_id,
      doctor_name: session.doctor_name,
      citizen_id: session.citizen_id,
      query: query,
      response: aiResponse.answer || '',
      safety_flag: aiResponse.safety_flag || 'informational',
      citations: JSON.stringify(aiResponse.citations || [])
    });

    await db.asServiceRole.entities.AuditLog.create({
      actor_id: session.doctor_id,
      actor_name: session.doctor_name,
      actor_role: 'doctor',
      citizen_id: session.citizen_id,
      event_type: 'ai_query',
      session_id: session.id,
      details: `Doctor queried: "${query}". Safety flag: ${aiResponse.safety_flag || 'unknown'}.`
    });

    return Response.json({ result: aiResponse });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}