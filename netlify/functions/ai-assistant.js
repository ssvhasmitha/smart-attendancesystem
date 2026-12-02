exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Method not allowed" }) };
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "GEMINI_API_KEY is not configured in Netlify." }) };
  }
  try {
    const body = JSON.parse(event.body || "{}");
    const question = String(body.question || "").trim().slice(0, 1500);
    if (!question) return { statusCode: 400, body: JSON.stringify({ error: "Please enter a question." }) };
    const students = Array.isArray(body.students) ? body.students.slice(0, 300) : [];
    const records = body.records && typeof body.records === "object" ? body.records : {};
    const safeStudents = students.map(s => ({ id: String(s.id || ""), name: String(s.name || ""), course: String(s.course || "") }));
    const prompt = `You are an attendance analytics assistant for a student attendance management system. Analyze only the supplied records. Do not invent missing attendance. Explain calculations clearly. If records are insufficient, say so. Treat attendance below 75% as needing attention, but note that this is a configurable example threshold, not an official rule. Be concise and use bullet points.\n\nStudents: ${JSON.stringify(safeStudents)}\nAttendance records keyed by date and student ID; values are Present or Absent: ${JSON.stringify(records).slice(0, 25000)}\n\nAdministrator question: ${question}`;
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      return { statusCode: upstream.status, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: result.error?.message || "Gemini API request failed." }) };
    }
    const answer = result.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n").trim();
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer: answer || "Gemini returned an empty response." }) };
  } catch (error) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Server error while generating attendance insights." }) };
  }
};
