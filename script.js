const format = value => new Intl.NumberFormat("en-US", {
  style:"currency", currency:"USD", minimumFractionDigits:2
}).format(value);

const defaults = {
  balance:12450.80,
  earnings:3240.60,
  today:184.50,
  transactions:[
    {type:"earning",title:"Project payout",detail:"Acme Studio • Today, 10:42 AM",amount:850,status:"Completed"},
    {type:"withdraw",title:"Bank withdrawal",detail:"Checking •••• 4821 • Yesterday",amount:-420,status:"Completed"},
    {type:"deposit",title:"Wallet deposit",detail:"Visa •••• 2048 • Dec 17",amount:1200,status:"Completed"},
    {type:"earning",title:"Freelance payment",detail:"Northwind Co. • Dec 16",amount:640,status:"Pending"}
  ]
};

let state = {...defaults};
try {
  const saved = JSON.parse(localStorage.getItem("earnlyDemo"));
  if (saved) state = {...defaults,...saved};
} catch {}

const modal = document.getElementById("modal");
const overlay = document.getElementById("overlay");
const form = document.getElementById("moneyForm");
const amountInput = document.getElementById("amount");
let mode = "deposit";
let balanceVisible = true;

function renderTransactions() {
  document.getElementById("transactionList").innerHTML = state.transactions.map(item => `
    <div class="transaction">
      <div class="tx-icon">${item.type==="withdraw"?"↘":item.type==="deposit"?"↗":"$"}</div>
      <div class="tx-info"><strong>${item.title}</strong><small>${item.detail}</small></div>
      <span class="tx-status ${item.status==="Pending"?"pending":""}">${item.status}</span>
      <span class="tx-amount ${item.amount>0?"plus":""}">${item.amount>0?"+":"-"}${format(Math.abs(item.amount))}</span>
    </div>
  `).join("");
}

function render() {
  document.getElementById("balance").textContent = balanceVisible ? format(state.balance) : "$••••••";
  document.getElementById("earnings").textContent = format(state.earnings);
  document.getElementById("today").textContent = format(state.today);
  document.getElementById("goalReached").textContent = format(state.earnings).replace(".60","");
  const percent = Math.min(100,Math.round(state.earnings/4000*100));
  document.getElementById("goalPercent").textContent = percent+"%";
  document.getElementById("ringValue").style.strokeDashoffset = 389.6*(1-percent/100);
  renderTransactions();
  localStorage.setItem("earnlyDemo",JSON.stringify(state));
}

function openModal(nextMode) {
  mode = nextMode;
  document.getElementById("modalTitle").textContent = mode==="deposit"?"Make a deposit":"Withdraw funds";
  document.getElementById("modalEyebrow").textContent = mode==="deposit"?"ADD MONEY":"SEND MONEY";
  document.getElementById("submit").textContent = mode==="deposit"?"Confirm deposit":"Confirm withdrawal";
  amountInput.value = "";
  modal.classList.add("open");
  overlay.classList.add("open");
  setTimeout(()=>amountInput.focus(),220);
}

function closeModal() {
  modal.classList.remove("open");
  overlay.classList.remove("open");
}

function toast(title,message) {
  document.getElementById("toastTitle").textContent = title;
  document.getElementById("toastMessage").textContent = message;
  document.getElementById("toast").classList.add("open");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(()=>document.getElementById("toast").classList.remove("open"),3200);
}

document.querySelectorAll("[data-action]").forEach(button=>{
  button.addEventListener("click",()=>openModal(button.dataset.action));
});
document.querySelectorAll("[data-amount]").forEach(button=>{
  button.addEventListener("click",()=>amountInput.value=button.dataset.amount);
});
document.getElementById("closeModal").addEventListener("click",closeModal);
overlay.addEventListener("click",closeModal);
document.getElementById("hideBalance").addEventListener("click",()=>{
  balanceVisible=!balanceVisible;
  render();
});
document.getElementById("menu").addEventListener("click",()=>{
  document.getElementById("sidebar").classList.toggle("open");
});

form.addEventListener("submit",event=>{
  event.preventDefault();
  const amount = Number(amountInput.value);
  if (!Number.isFinite(amount)||amount<=0) return;
  if (mode==="withdraw"&&amount>state.balance) {
    toast("Insufficient demo balance","Enter an amount within your available balance.");
    return;
  }
  state.balance += mode==="deposit"?amount:-amount;
  state.transactions.unshift({
    type:mode,
    title:mode==="deposit"?"Wallet deposit":"Bank withdrawal",
    detail:mode==="deposit"?"Demo bank account •••• 4821":"Checking •••• 4821 • Just now",
    amount:mode==="deposit"?amount:-amount,
    status:"Completed"
  });
  closeModal();
  render();
  toast(mode==="deposit"?"Deposit complete":"Withdrawal complete","Your demo balance was updated.");
});

document.addEventListener("keydown",event=>{
  if(event.key==="Escape") closeModal();
});

render();
