const $ = id => document.getElementById(id);
const today = () => new Date().toISOString().slice(0,10);
let students = JSON.parse(localStorage.getItem("attendease_students") || "null") || [
 {id:"STU001",name:"Aarav Mehta",course:"Computer Science",email:"aarav@example.com"},
 {id:"STU002",name:"Diya Sharma",course:"Information Technology",email:"diya@example.com"},
 {id:"STU003",name:"Ishaan Rao",course:"Computer Science",email:"ishaan@example.com"},
 {id:"STU004",name:"Meera Nair",course:"Electronics",email:"meera@example.com"},
 {id:"STU005",name:"Kabir Patel",course:"Information Technology",email:"kabir@example.com"}
];
let records = JSON.parse(localStorage.getItem("attendease_records") || "{}");
let activeDate = today();
function persist(){localStorage.setItem("attendease_students",JSON.stringify(students));localStorage.setItem("attendease_records",JSON.stringify(records))}
function initials(name){return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}
function statusFor(id,date=activeDate){return records[date]?.[id]||"Pending"}
function statusPill(status){return `<span class="pill ${status.toLowerCase()}">${status}</span>`}
function studentCell(s){return `<div class="student-cell"><span class="mini-avatar">${initials(s.name)}</span>${escapeHtml(s.name)}</div>`}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function renderDashboard(){
 const day=records[today()]||{},present=Object.values(day).filter(x=>x==="Present").length,absent=Object.values(day).filter(x=>x==="Absent").length,marked=present+absent;
 $("totalCount").textContent=students.length;$("presentCount").textContent=present;$("absentCount").textContent=absent;$("rateCount").textContent=(marked?Math.round(present/marked*100):0)+"%";
 $("dashboardRows").innerHTML=students.slice(0,6).map(s=>`<tr><td>${studentCell(s)}</td><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.course)}</td><td>${statusPill(day[s.id]||"Pending")}</td></tr>`).join("")||emptyRow(4,"No students added yet.");
}
function renderStudents(){
 const q=$("studentSearch").value.toLowerCase();
 const list=students.filter(s=>[s.name,s.id,s.course,s.email].join(" ").toLowerCase().includes(q));
 $("studentTotal").textContent=`${students.length} students`;
 $("studentRows").innerHTML=list.map(s=>`<tr><td>${studentCell(s)}</td><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.course)}</td><td>${escapeHtml(s.email||"—")}</td><td><button class="action-btn" data-edit="${escapeHtml(s.id)}">Edit</button><button class="action-btn delete" data-delete="${escapeHtml(s.id)}">Delete</button></td></tr>`).join("")||emptyRow(5,"No matching students.");
}
function renderAttendance(){
 $("attendanceDate").value=activeDate;
 $("attendanceRows").innerHTML=students.map(s=>`<tr><td>${studentCell(s)}</td><td>${escapeHtml(s.id)}</td><td>${escapeHtml(s.course)}</td><td><select class="select-status" data-status="${escapeHtml(s.id)}"><option ${statusFor(s.id)==="Pending"?"selected":""} value="Pending">Not marked</option><option ${statusFor(s.id)==="Present"?"selected":""} value="Present">Present</option><option ${statusFor(s.id)==="Absent"?"selected":""} value="Absent">Absent</option></select></td></tr>`).join("")||emptyRow(4,"Add students to start taking attendance.");
 const marked=Object.values(records[activeDate]||{}).filter(x=>x!=="Pending").length;
 $("markedSummary").textContent=`${marked} of ${students.length} students marked`;
 const dates=Object.keys(records).filter(d=>Object.keys(records[d]).length).sort().reverse().slice(0,7);
 $("historyList").innerHTML=dates.map(d=>{const vals=Object.values(records[d]),p=vals.filter(x=>x==="Present").length,a=vals.filter(x=>x==="Absent").length;return `<div class="history-item"><b>${new Date(d+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}</b><span>${p} present · ${a} absent</span></div>`}).join("")||`<p class="muted">No saved attendance records yet.</p>`;
}
function emptyRow(n,msg){return `<tr><td colspan="${n}" style="text-align:center;padding:28px;color:#999">${msg}</td></tr>`}
function refresh(){renderDashboard();renderStudents();renderAttendance();persist()}
function navigate(section){
 document.querySelectorAll(".section").forEach(x=>x.classList.add("hidden"));
 $(section+"Section").classList.remove("hidden");
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.section===section));
 $("pageTitle").textContent=section[0].toUpperCase()+section.slice(1);
 if(section==="attendance")renderAttendance();
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.section)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("attendanceDate").value=today();
$("attendanceDate").addEventListener("change",e=>{activeDate=e.target.value||today();renderAttendance()});
$("quickMark").addEventListener("click",()=>navigate("attendance"));
$("addStudentBtn").addEventListener("click",()=>openModal());
$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
function openModal(student){
 $("studentForm").reset();$("editId").value=student?.id||"";$("modalTitle").textContent=student?"Edit student":"Add student";
 if(student){$("studentName").value=student.name;$("studentId").value=student.id;$("studentId").disabled=true;$("studentCourse").value=student.course;$("studentEmail").value=student.email||""}else{$("studentId").disabled=false}
 $("studentModal").classList.remove("hidden");
}
function closeModal(){$("studentModal").classList.add("hidden");$("studentId").disabled=false}
$("studentForm").addEventListener("submit",e=>{
 e.preventDefault();const old=$("editId").value,id=$("studentId").value.trim();
 const item={id,name:$("studentName").value.trim(),course:$("studentCourse").value.trim(),email:$("studentEmail").value.trim()};
 if(!old&&students.some(s=>s.id.toLowerCase()===id.toLowerCase()))return showToast("That student ID already exists.");
 if(old){students=students.map(s=>s.id===old?item:s)}else students.push(item);
 closeModal();refresh();showToast(old?"Student updated.":"Student added successfully.");
});
$("studentRows").addEventListener("click",e=>{
 const edit=e.target.dataset.edit,del=e.target.dataset.delete;
 if(edit){const s=students.find(x=>x.id===edit);openModal(s)}
 if(del&&confirm("Delete this student and their attendance records?")){students=students.filter(s=>s.id!==del);Object.values(records).forEach(day=>delete day[del]);refresh();showToast("Student deleted.")}
});
$("studentSearch").addEventListener("input",renderStudents);
$("saveAttendance").addEventListener("click",()=>{
 const day={...(records[activeDate]||{})};document.querySelectorAll("[data-status]").forEach(sel=>{if(sel.value==="Pending")delete day[sel.dataset.status];else day[sel.dataset.status]=sel.value});
 records[activeDate]=day;refresh();showToast("Attendance saved for "+activeDate+".");
});
$("exportCsv").addEventListener("click",()=>{
 const day=records[activeDate]||{},rows=[["Date","Student ID","Student Name","Course","Status"],...students.map(s=>[activeDate,s.id,s.name,s.course,day[s.id]||"Not marked"])];
 const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
 const blob=new Blob([csv],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`attendance-${activeDate}.csv`;a.click();URL.revokeObjectURL(url);
});
refresh();

// Gemini-powered attendance insights (API key stays on the Netlify server).
const aiQuestion = $("aiQuestion");
const aiResult = $("aiResult");
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => { aiQuestion.value = button.dataset.prompt; aiQuestion.focus(); });
});
$("askAiBtn").addEventListener("click", async () => {
  const question = aiQuestion.value.trim();
  if (!question) return showToast("Enter a question for the AI assistant.");
  const button = $("askAiBtn");
  button.disabled = true; button.textContent = "Analyzing…";
  aiResult.classList.remove("hidden"); aiResult.classList.add("loading");
  aiResult.textContent = "Gemini is analyzing the saved attendance records. Please wait…";
  const payload = { question, students, records };
  try {
    const response = await fetch("/.netlify/functions/ai-assistant", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "AI request failed.");
    aiResult.textContent = data.answer || "No response was returned.";
  } catch (error) {
    aiResult.textContent = "Could not contact the AI assistant. " + error.message + "\n\nCheck that GEMINI_API_KEY is set in Netlify environment variables and that the latest deployment includes the Netlify Function.";
  } finally {
    aiResult.classList.remove("loading"); button.disabled = false; button.textContent = "✦ Ask Gemini AI";
  }
});
