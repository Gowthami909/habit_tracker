const today = new Date();
const DAYS = 30;

let habits = JSON.parse(localStorage.getItem("habits")) || [
  {id:1,name:"Exercise"},
  {id:2,name:"Read"},
  {id:3,name:"Meditate"}
];

let logs = JSON.parse(localStorage.getItem("logs")) || {};

const canvas = document.getElementById("heatmapCanvas");
const ctx = canvas.getContext("2d");

function saveData(){
  localStorage.setItem("habits", JSON.stringify(habits));
  localStorage.setItem("logs", JSON.stringify(logs));
}

function renderHabits(){
  const list = document.getElementById("habitList");
  list.innerHTML = "";

  habits.forEach(habit=>{
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${habit.name}</span>
      <div>
        <button onclick="toggleHabit(${habit.id})">✔</button>
        <button onclick="deleteHabit(${habit.id})">🗑</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function toggleHabit(id){
  const dateKey = today.toISOString().split("T")[0];
  if(!logs[dateKey]) logs[dateKey]={};

  logs[dateKey][id] = !logs[dateKey][id];
  saveData();
  renderHeatmap();
  updateInsights();
}

function deleteHabit(id){
  habits = habits.filter(h=>h.id!==id);
  saveData();
  renderHabits();
}

document.getElementById("habitForm").addEventListener("submit",(e)=>{
  e.preventDefault();
  const name=document.getElementById("habitName").value;
  habits.push({id:Date.now(), name});
  saveData();
  renderHabits();
  e.target.reset();
});

function renderHeatmap(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  for(let i=0;i<DAYS;i++){
    const date=new Date();
    date.setDate(today.getDate()-i);
    const key=date.toISOString().split("T")[0];

    const count= logs[key]?Object.values(logs[key]).filter(Boolean).length:0;

    const intensity = Math.min(count*50,255);
    ctx.fillStyle = `rgb(0,${intensity},0)`;

    const x = canvas.width - (i*22);
    ctx.fillRect(x,20,18,18);
  }
}

function updateInsights(){
  let streak=0;
  let longest=0;
  let temp=0;
  let totalDays=0;
  let completedDays=0;

  for(let i=0;i<DAYS;i++){
    const date=new Date();
    date.setDate(today.getDate()-i);
    const key=date.toISOString().split("T")[0];
    const done = logs[key] && Object.values(logs[key]).some(Boolean);

    if(done){
      temp++;
      completedDays++;
      streak++;
    } else {
      longest=Math.max(longest,temp);
      temp=0;
      streak=0;
    }
    totalDays++;
  }
  longest=Math.max(longest,temp);

  document.getElementById("currentStreak").innerText=streak;
  document.getElementById("longestStreak").innerText=longest;

  const rate=Math.round((completedDays/totalDays)*100);
  document.getElementById("completionRate").innerText=rate+"%";

  document.getElementById("weeklyBar").style.width =
    Math.min(rate*1.5,100)+"%";
  document.getElementById("monthlyBar").style.width =
    rate+"%";
}

document.getElementById("contrastToggle").onclick=()=>{
  document.body.classList.toggle("high-contrast");
};

renderHabits();
renderHeatmap();
updateInsights();
