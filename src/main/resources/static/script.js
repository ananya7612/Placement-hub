const BASE = "http://localhost:8084";

// ================= LOGIN =================
async function login(){

  const errorEl = document.getElementById("loginError");
  errorEl.innerText = "";

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if(username === ""){
    errorEl.innerText = "Enter username";
    return;
  }

  if(password === ""){
    errorEl.innerText = "Enter password";
    return;
  }

  try{

    const res = await fetch(BASE + "/users/login", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ username, password })
    });

    const text = await res.text();

    if(!res.ok){
      errorEl.innerText = text;
      return;
    }

    const data = JSON.parse(text);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));

    if(data.role === "ADMIN"){
      window.location = "admin.html";
    } else {
      window.location = "student.html";
    }

  }catch(e){
    errorEl.innerText = "Server error";
  }
}


// ================= DASHBOARD INIT =================
function initStudentDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    document.getElementById("studentName").innerText = user.username;
    document.getElementById("studentEmail").innerText = user.username + "@university.edu";
    document.getElementById("welcome").innerText = "Hi, " + user.username;
    document.getElementById("avatarInitial").innerText = user.username.charAt(0).toUpperCase();
  }
}

// ================= LOAD DRIVES =================
async function loadDrives(){
  const res = await fetch(BASE + "/drives");
  let data = [];
  try {
     data = await res.json();
  } catch(e) { /* mock or empty */ }

  const container = document.getElementById("drives");
  if(!container) return;

  container.innerHTML = "";
  
  if (data.length === 0) {
      container.innerHTML = `<div style="text-align: center; color: var(--text-muted); grid-column: 1/-1; padding: 2rem 0;">No active drives available right now.</div>`;
      return;
  }

  data.forEach(d=>{
    container.innerHTML += `
      <div class="job-card">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
          <h3 style="margin:0; font-size: 1.2rem;">${d.company}</h3>
          <span style="background: rgba(139, 92, 246, 0.2); color: #c4b5fd; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600;">NEW</span>
        </div>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 0.5rem; font-family: 'Inter';">${d.role}</p>
        <p style="font-size: 0.85rem; color: #a5b4fc; margin-bottom: 1.5rem;">Package: ${d.salary || 'TBD'} LPA</p>
        
        <button class="primary" style="width: 100%; border-radius: 8px; padding: 0.7rem;" onclick="apply(${d.id})">Apply Now</button>
      </div>
    `;
  });
}

// ================= APPLY =================
async function apply(id){
  const user = JSON.parse(localStorage.getItem("user"));
  try {
    await fetch(BASE + "/applications", {
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "Authorization":"Bearer " + localStorage.getItem("token")
      },
      body: JSON.stringify({ studentId: user.id, driveId: id })
    });
    alert("Application submitted successfully!");
    loadMyApplications();
  } catch(e) {
    alert("Application passed or already applied.");
  }
}

// ================= LOAD MY APPLICATIONS =================
async function loadMyApplications() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;
  const container = document.getElementById("myApps");
  if (!container) return;

  let data = [];
  try {
    const res = await fetch(BASE + `/applications/student/${user.id}`);
    data = await res.json();
  } catch(e) {}

  container.innerHTML = "";
  document.getElementById("appCount").innerText = data.length || 0;

  if (data.length === 0) {
     container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 2rem 0; font-size: 0.9rem;">You haven't applied to any drives yet.</div>`;
     return;
  }

  let shortlisted = 0;
  let offers = 0;
  
  data.forEach(a => {
    let statusColor = "var(--text-muted)";
    if (a.status === 'SHORTLISTED') { statusColor = "var(--primary)"; shortlisted++; }
    if (a.status === 'OFFERED') { statusColor = "#34d399"; offers++; }
    if (a.status === 'REJECTED') { statusColor = "#f43f5e"; }

    container.innerHTML += `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 10px; padding: 1rem; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center;">
        <div>
           <h4 style="margin: 0; font-size: 1rem; color: var(--text-main);">Drive #${a.driveId}</h4>
           <small style="color: var(--text-muted); font-family: 'Inter';">Applied recently</small>
        </div>
        <div style="background: rgba(255,255,255,0.05); border: 1px solid var(--border); padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.75rem; font-weight: 700; color: ${statusColor};">
           ${a.status || 'PENDING'}
        </div>
      </div>
    `;
  });

  document.getElementById("shortlistCount").innerText = shortlisted;
  document.getElementById("offerCount").innerText = offers;
}

// ================= CHART INIT =================
function renderChart() {
    const ctx = document.getElementById('studentChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Applications',
                data: [0, 1, 3, 2, 5, 4],
                borderColor: '#6366f1',
                tension: 0.4,
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { display: false }, x: { grid: { display: false } } } }
    });
}

// ================= SPA TAB SWITCHING =================
function switchView(viewId, el) {
  // Update sidebar active class
  document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
  if(el) el.classList.add('active');

  // Hide all views
  document.querySelectorAll('.view-section').forEach(v => v.classList.add('hidden'));

  // Show target view
  const target = document.getElementById('view-' + viewId);
  if(target) target.classList.remove('hidden');

  // Page titles
  const welcome = document.getElementById('welcome');
  const sub = document.getElementById('subWelcome');
  if(viewId === 'dashboard') { welcome.innerText = 'Dashboard'; sub.innerText = 'Your placement journey overview'; }
  if(viewId === 'jobs') { welcome.innerText = 'Job Board'; sub.innerText = 'Discover and apply for open roles'; }
  if(viewId === 'applications') { welcome.innerText = 'My Applications'; sub.innerText = 'Track your application status pipeline'; }
  if(viewId === 'profile') { welcome.innerText = 'Profile Setup'; sub.innerText = 'Manage your professional details'; }
}

// ================= RESUME UPLOAD =================
function openResumeModal() {
  document.getElementById('resume-modal').classList.remove('hidden');
}

function closeResumeModal() {
  document.getElementById('resume-modal').classList.add('hidden');
}

function processUpload() {
  const btn = document.querySelector('#resume-modal button');
  btn.innerText = 'Uploading...';
  btn.style.opacity = '0.7';

  // Mock upload delay
  setTimeout(() => {
    btn.innerText = 'Upload Document';
    btn.style.opacity = '1';
    closeResumeModal();
    alert('Resume uploaded successfully! Profile strength increased.');
    const el = document.querySelector('.progress');
    if(el) el.style.width = '100%';
  }, 1500);
}

// Ensure the upload zone opens file dialog
document.addEventListener('DOMContentLoaded', () => {
  const uploadZone = document.querySelector('.upload-zone');
  const fileInput = document.getElementById('resumeInput');
  if(uploadZone && fileInput) {
    uploadZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      if(e.target.files.length > 0) {
        uploadZone.querySelector('h4').innerText = e.target.files[0].name;
        uploadZone.style.borderColor = '#10b981'; // green
      }
    });
  }
});

// ================= POPULATE APPLICATIONS TAB =================
async function populateFullAppsTable() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;
  const tbody = document.getElementById("fullAppsList");
  if (!tbody) return;

  let data = [];
  try {
    const res = await fetch(BASE + `/applications/student/${user.id}`);
    data = await res.json();
  } catch(e) {}

  if (data.length === 0) {
     tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 3rem; color: var(--text-muted);">You haven't applied to any roles yet.</td></tr>`;
     return;
  }

  tbody.innerHTML = "";
  
  data.forEach(a => {
    let statusColor = "var(--text-muted)";
    if (a.status === 'SHORTLISTED') statusColor = "var(--primary)"; 
    if (a.status === 'OFFERED') statusColor = "#34d399"; 
    if (a.status === 'REJECTED') statusColor = "#f43f5e"; 

    tbody.innerHTML += `
      <tr>
        <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
           <div style="font-weight: 600; color: white;">Drive #${a.driveId}</div>
           <div style="font-size: 0.85rem; color: var(--text-muted);">Software Engineering</div>
        </td>
        <td style="padding: 1.5rem; border-bottom: 1px solid var(--border); color: var(--text-muted);">
           Just now
        </td>
        <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
           <span style="background: rgba(255,255,255,0.05); padding: 0.4rem 0.8rem; border-radius: 50px; font-size: 0.8rem; font-weight: 700; color: ${statusColor};">
             ${a.status || 'PENDING'}
           </span>
        </td>
        <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
           <button class="btn-outline" style="padding: 0.4rem 1rem; font-size: 0.85rem;">View</button>
        </td>
      </tr>
    `;
  });
}

// ================= LOGOUT =================
function logout() {
  localStorage.clear();
  window.location.href = 'login.html';
}

// ================= ADMIN LOGIC =================

function initAdminDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    document.getElementById("adminName").innerText = user.username;
    document.getElementById("adminEmail").innerText = user.username + "@company.com";
    document.getElementById("welcome").innerText = "Welcome, " + user.username;
    document.getElementById("adminAvatarInitial").innerText = user.username.charAt(0).toUpperCase();
  }
}

function openModal() {
  const m = document.getElementById("modal");
  if(m) m.classList.remove("hidden");
}

function closeModal() {
  const m = document.getElementById("modal");
  if(m) m.classList.add("hidden");
}

async function createDrive() {
  const company = document.getElementById("company").value;
  const role = document.getElementById("role").value;
  const salary = document.getElementById("package").value;
  const eligibility = document.getElementById("eligibility").value;

  try {
    const res = await fetch(BASE + "/drives", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
      },
      body: JSON.stringify({ company, role, salary, eligibility })
    });
    if(!res.ok) throw new Error("Failed to create drive");
    alert("Job Drive Published Successfully!");
    closeModal();
    loadAdminDrives(); // refresh list
  } catch(e) {
    alert("Error creating job drive.");
  }
}

async function loadAdminDrives() {
  const container = document.getElementById("adminDrivesGrid");
  if(!container) return;

  const summary = document.getElementById("totalDrives");

  let data = [];
  try {
    const res = await fetch(BASE + "/drives");
    data = await res.json();
  } catch(e) {}

  if(summary) summary.innerText = data.length || 0;

  if (data.length === 0) {
      container.innerHTML = `<div style="text-align: center; color: var(--text-muted); grid-column: 1/-1; padding: 2rem 0;">No active drives published. Create one to begin.</div>`;
      return;
  }

  container.innerHTML = "";
  data.forEach(d => {
    container.innerHTML += `
      <div class="job-card" style="position: relative;">
        <button class="cancel" style="position: absolute; top: 1rem; right: 1rem; border:none; background:rgba(244, 63, 94, 0.1); color: #f43f5e; border-radius: 4px; padding: 0.2rem 0.5rem; font-size:0.75rem; cursor:pointer;" onclick="alert('Drive deletion requires advanced scope.')">Close</button>
        <h3 style="margin:0; font-size: 1.2rem; margin-bottom:0.2rem;">${d.company}</h3>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 0.5rem;">${d.role}</p>
        <div style="display:flex; gap: 1rem; margin-bottom: 1.5rem; font-size: 0.85rem;">
           <span style="color: #a5b4fc;">Pkg: ${d.salary || '-'} LPA</span>
           <span style="color: #34d399;">Elig: ${d.eligibility || '-'} CGPA</span>
        </div>
        <button class="btn-outline" style="width: 100%; border-radius: 8px; padding: 0.5rem; text-align:center;">View Candidates</button>
      </div>
    `;
  });
}

function renderAdminChart() {
    const ctx = document.getElementById('adminChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Software Eng', 'Data Analyst', 'Product Mgr', 'SRE'],
            datasets: [{
                label: 'Applicants',
                data: [120, 85, 45, 60],
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
                borderColor: '#6366f1',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { display: false }, x: { grid: { display: false } } } }
    });
}

async function loadAdminApplicants() {
    const table = document.getElementById("adminFullAppsList");
    const dashList = document.getElementById("dashAdminApps");
    const summaryApp = document.getElementById("totalApps");
    const summarySel = document.getElementById("selected");

    let data = [];
    try {
        const res = await fetch(BASE + "/applications", {
            headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
        });
        if(res.ok) data = await res.json();
    } catch(e){}

    if(summaryApp) summaryApp.innerText = data.length || 0;
    
    let selectedCount = 0;

    let tableHtml = "";
    let dashHtml = "";

    if (data.length === 0) {
        if(table) table.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 3rem; color: var(--text-muted);">No candidates have applied yet.</td></tr>`;
        if(dashList) dashList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">No recent applicants</div>`;
        return;
    }

    data.forEach((a, i) => {
        if(a.status === 'OFFERED') selectedCount++;

        let sc = "var(--text-muted)";
        if (a.status === 'SHORTLISTED') sc = "var(--primary)"; 
        if (a.status === 'OFFERED') sc = "#34d399"; 
        if (a.status === 'REJECTED') sc = "#f43f5e"; 

        tableHtml += `
          <tr>
            <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
               <div style="font-weight: 600; color: white;">Student #${a.studentId}</div>
            </td>
            <td style="padding: 1.5rem; border-bottom: 1px solid var(--border); color: var(--text-muted);">
               Drive #${a.driveId}
            </td>
            <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
               <span style="background: rgba(255,255,255,0.05); padding: 0.4rem 0.8rem; border-radius: 50px; font-size: 0.8rem; font-weight: 700; color: ${sc};">
                 ${a.status || 'PENDING'}
               </span>
            </td>
            <td style="padding: 1.5rem; border-bottom: 1px solid var(--border);">
               <select onchange="updateStatus(${a.id}, this.value)" style="background: rgba(0,0,0,0.2); border: 1px solid var(--border); color: white; padding: 0.4rem; border-radius: 4px;">
                  <option disabled selected>Update</option>
                  <option value="SHORTLISTED">Shortlist</option>
                  <option value="OFFERED">Offer Job</option>
                  <option value="REJECTED">Reject</option>
               </select>
            </td>
          </tr>
        `;

        if(i < 4) { // Only top 4 for dashboard
            dashHtml += `
              <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 10px; padding: 1rem; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <h4 style="margin: 0; font-size: 1rem; color: var(--text-main);">Student #${a.studentId}</h4>
                  <small style="color: var(--text-muted); font-family: 'Inter';">Applied to Drive #${a.driveId}</small>
                </div>
                <div style="background: rgba(255,255,255,0.05); border: 1px solid var(--border); padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.75rem; font-weight: 700; color: ${sc};">
                  ${a.status || 'PENDING'}
                </div>
              </div>
            `;
        }
    });

    if(table) table.innerHTML = tableHtml;
    if(dashList) dashList.innerHTML = dashHtml;
    if(summarySel) summarySel.innerText = selectedCount;
}

async function updateStatus(appId, newStatus) {
    if(!newStatus) return;
    try {
        await fetch(BASE + `/applications/${appId}/status?status=${newStatus}`, {
            method: "PUT",
            headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
        });
        alert('Status updated successfully');
        loadAdminApplicants(); // Refresh list to visibly see change
    } catch(e) { alert('Failed to update status'); }
}


// ================= AUTO LOAD =================
window.onload = function(){
  // Check if we are on Student Dashboard
  if (document.getElementById("studentName")) {
    initStudentDashboard();
    renderChart();
    populateFullAppsTable();
    loadDrives();
    loadMyApplications();
  }

  // Check if we are on Admin Dashboard
  if (document.getElementById("adminName")) {
    initAdminDashboard();
    renderAdminChart();
    loadAdminDrives();
    loadAdminApplicants();
  }
};