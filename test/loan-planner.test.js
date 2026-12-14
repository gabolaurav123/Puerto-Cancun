"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const logic = app.slice(app.indexOf("function projectMortgage("), app.indexOf("function initializeMortgageCalculator("));
const calculate = vm.runInNewContext(logic + "\nprojectMortgage");
const { compareLoanTerms, loanBudget } = vm.runInNewContext(logic + "\n({compareLoanTerms, loanBudget})");
const loan = { price: 300000, downMode: "percent", downPayment: 20, years: 20, annualRate: 6, extra: 0,
  annualInsurance: 1200, notaryPercent: 5, commissionPercent: 1, closingCosts: 800 };
const sum = (rows, key) => rows.reduce((acc, row) => acc + row[key], 0);
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.005, value + " differs from " + expected);

test("fixed payment includes insurance, notary on price and origination on the principal", () => {
  const ref = calculate(loan);
  near(ref.principal, 240000);
  near(ref.initial, 60000 + 15000 + 2400 + 800);
  near(ref.payment, 1719.43);
  near(ref.firstPayment, ref.payment + 100);
  near(ref.total, ref.initial + ref.firstPayment * 240);
  near(ref.schedule[0].interest, 1200);
  assert.equal(ref.annual.length, 20);
  assert.equal(ref.schedule.at(-1).balance, 0);
  const amount = calculate({...loan, downMode:"amount", downPayment:60000});
  near(amount.firstPayment, ref.firstPayment);
});

test("interest free loan, early payment, and very large extra never overpay the balance", () => {
  const free = calculate({ ...loan, annualRate:0, extra:1000 });
  near(free.payment, 1000);
  near(free.firstPayment, 2100);
  near(free.interest, 0);
  assert.equal(free.schedule.length, 120);
  const early = calculate({ ...loan, extra:1e6 });
  assert.equal(early.schedule.length, 1);
  near(early.firstPayment, 240000 + 1200 + 100);
  assert.equal(early.monthsSaved,239);
  near(early.saved, calculate(loan).interest - 1200);
});

test("monthly and annual projections reconcile, including a partial final year", () => {
  for (const years of [1,20,40]) {
    for (const extra of [0, 375, 10000]) {
      const result = calculate({...loan, years, extra});
      assert.equal(result.schedule.at(-1).balance,0);
      assert.equal(result.annual.at(-1).balance,0);
      assert.ok(result.schedule.every(row => row.balance >= 0 && row.capital >= 0));
      for (const rows of [result.schedule, result.annual]) {
        near(sum(rows, "capital"), result.principal);
        near(sum(rows, "interest"), result.interest);
        near(sum(rows, "paid"), result.total - result.initial);
        near(sum(rows, "insurance"), result.insurance * result.schedule.length);
        for (const row of rows) near(row.capital + row.interest + row.insurance, row.paid);
      }
      near(result.total, result.initial + result.principal + result.interest + result.insurance * result.schedule.length);
    }
  }
});

test("term choices include a custom year once and apply the same extra principal and expenses", () => {
  for (const years of [1, 12, 20, 40]) {
    const input = { ...loan, years, extra: 375 };
    const plans = compareLoanTerms(input, calculate(input));
    assert.equal(plans.filter(p => p.years === years).length, 1);
    assert.equal(plans.length, years === 20 ? 4 : 5);
    for (const plan of plans) {
      const expected = calculate({ ...input, years:plan.years });
      near(plan.payment, expected.firstPayment);
      near(plan.interest, expected.interest);
      near(plan.total, expected.total);
      assert.equal(plan.months, expected.schedule.length);
    }
  }
});

test("budget uses the first payment including extra and insurance and treats a shortfall as negative", () => {
  const payment = calculate({ ...loan, annualRate: 0, extra: 250 }).firstPayment;
  assert.equal(loanBudget(payment, 0, 200), null);
  const budget = loanBudget(payment, 3000, 2000);
  near(budget.ratio, 45);
  near(budget.remaining, -350);
  near(loanBudget(payment * 18, 3000 * 18, 2000 * 18).ratio, budget.ratio);
});
