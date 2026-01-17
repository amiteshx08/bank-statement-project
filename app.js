import { writeFileSync } from "fs";

async function getData() {
  try {
    const res = await fetch(
      "https://gist.githubusercontent.com/yash2324/60db76164a7bf5e8e6426c89bd84f265/raw/4f0728dd61f577bbc65ce2c3c6c8466429a77c3d/fe02_bank.csv"
    );
    return await res.text();
  } catch (err) {
    console.log(`Error: ${err}`);
  }
}

const data = await getData();

const rows = data.trim().split('\n');
const clms = rows[0].split(',');

const transactions = [];

for(let i = 1; i < rows.length; i++) {
  if(rows[i] === "") continue;

  const values = rows[i].split(',');
  const myObj = {};
  
  clms.forEach((clm, i) => {
    myObj[clm] = values[i];
  });

  myObj.Amount = Number(myObj.Amount)
  transactions.push(myObj);
}
//Not required as data is already sorted in ascending order according to dates
// transactions.sort((a,b) => new Date(a.Date) - new Date(b.Date));

const summaryObj = {};

for(const txn of transactions){
  const name = txn.AccountHolder;

  if(!summaryObj[name]) {
    summaryObj[name] = {
      AccountHolder: name,
      TotalCredit: 0,
      TotalDebit: 0,
      LargestTransaction: 0,
      SalaryTransactions: []
    }
  }

  if(txn.Type === 'credit') {
    summaryObj[name].TotalCredit += txn.Amount;
  }
  else{
    summaryObj[name].TotalDebit += txn.Amount;
  }

  if(txn.Amount > summaryObj[name].LargestTransaction) {
    summaryObj[name].LargestTransaction = txn.Amount;
  }

  if(txn.Remarks.toLowerCase().includes('salary')) {
    summaryObj[name].SalaryTransactions.push(txn.TransactionID);
  }
}

const summaryArray = Object.values(summaryObj);

let output = "AccountHolder,TotalCredit,TotalDebit,LargestTransaction,SalaryTransactions\n";

summaryArray.forEach(item => {
  output += `${item.AccountHolder},${item.TotalCredit},${item.TotalDebit},${item.LargestTransaction},"${item.SalaryTransactions.join("|")}"\n`;
});

writeFileSync("bank_summary.csv", output);

console.log("\\/ bank_summary.csv created");