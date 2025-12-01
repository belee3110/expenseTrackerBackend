const {
  addExpense,
  updateExpense,
  deleteExpense,
  getExpensesByGroupId,
  getExpenseUsers,
  getGroupExpenseSummary,
  logActivity,
} = require("../services/expenseService");

const db = require("../config/db");
const logger = require("../utils/logger");

// ============================================================
// 🧾 ADD EXPENSE
// ============================================================
async function addExpenseController(req, res) {
  try {
    const {
      groupId,
      title,
      description,
      amount,
      expenseType,
      paidBy,
      splitType,
      splitDetails,
      expenseDate,
    } = req.body;

    if (!groupId || !title || !amount || !paidBy || !expenseDate) {
      logger.warn("Add Expense - Missing fields", { body: req.body });
      return res.status(400).json({ error: "Missing required fields" });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      logger.warn("Add Expense - Invalid amount", { amount });
      return res.status(400).json({ error: "Invalid amount value" });
    }

    const expense = await addExpense({
      groupId,
      title,
      description: description || null,
      amount: numericAmount,
      expenseType: expenseType || "other",
      paidBy,
      splitType,
      splitDetails,
      expenseDate,
    });

    logger.info("Expense added", { expenseId: expense.expenseId });

    // 🟢 Log activity
    await logActivity({
      entityId: expense.expenseId,
      tableName: "expense",
      userId: paidBy,
      type: "created",
      newJson: expense,
      ipAddress: req.ip || null,
    });

    res.status(201).json(expense);
  } catch (err) {
    logger.error("Add Expense Error", { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

// ============================================================
// ✏️ UPDATE EXPENSE
// ============================================================
async function updateExpenseController(req, res) {
  try {
    const { expenseId } = req.params;
    const {
      title,
      description,
      amount,
      expenseType,
      paidBy,
      splitType,
      splitDetails,
      expenseDate,
    } = req.body;

    if (!expenseId) {
      logger.warn("Update Expense - Expense ID missing");
      return res.status(400).json({ error: "Expense ID is required" });
    }

    if (!title || !amount || !paidBy || !expenseDate) {
      logger.warn("Update Expense - Missing fields", { body: req.body });
      return res.status(400).json({ error: "Missing required fields" });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      logger.warn("Update Expense - Invalid amount", { amount });
      return res.status(400).json({ error: "Invalid amount value" });
    }

    const oldExpense = await getExpenseUsers(expenseId);

    const expense = await updateExpense({
      expenseId,
      title,
      description: description || null,
      amount: numericAmount,
      expenseType: expenseType || "other",
      paidBy,
      splitType,
      splitDetails,
      expenseDate,
    });

    logger.info("Expense updated", { expenseId });

    await logActivity({
      entityId: expense.expenseId,
      tableName: "expense",
      userId: paidBy,
      type: "updated",
      oldJson: oldExpense,
      newJson: expense,
      ipAddress: req.ip || null,
    });

    res.status(200).json(expense);
  } catch (err) {
    logger.error("Update Expense Error", { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

// ============================================================
// ❌ DELETE EXPENSE
// ============================================================
async function deleteExpenseController(req, res) {
  try {
    const { expenseId } = req.params;
    if (!expenseId) {
      logger.warn("Delete Expense - Expense ID missing");
      return res.status(400).json({ error: "Expense ID required" });
    }

    const oldExpense = await getExpenseUsers(expenseId);

    const result = await deleteExpense(expenseId);

    logger.info("Expense deleted", { expenseId });

    await logActivity({
      entityId: expenseId,
      tableName: "expense",
      userId: req.user?.userId || oldExpense?.paidBy || null,
      type: "deleted",
      oldJson: oldExpense,
      ipAddress: req.ip || null,
    });

    res.status(200).json(result);
  } catch (err) {
    logger.error("Delete Expense Error", { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

// ============================================================
// 📜 GET EXPENSES BY GROUP
// ============================================================
async function getExpensesByGroupController(req, res) {
  try {
    const { groupId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search ? req.query.search.trim() : "";

    if (!groupId) {
      logger.warn("Get Expenses By Group - Group ID missing");
      return res.status(400).json({ error: "Group ID is required" });
    }

    const data = await getExpensesByGroupId(groupId, page, limit, search);

    logger.info("Expenses fetched", {
      groupId,
      count: data.expenses.length,
    });

    res.json(data);
  } catch (err) {
    logger.error("Get Expenses By Group Error", { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

// ============================================================
// 📊 GET EXPENSE BY ID
// ============================================================
async function getExpenseByIdController(req, res) {
  try {
    const { expenseId } = req.params;
    if (!expenseId) {
      logger.warn("Get Expense By ID - ID missing");
      return res.status(400).json({ error: "Expense ID is required" });
    }

    const expense = await getExpenseUsers(expenseId);

    logger.info("Expense fetched", { expenseId });

    res.json(expense);
  } catch (err) {
    logger.error("Get Expense By ID Error", { error: err.message });
    res.status(404).json({ error: err.message });
  }
}

// ============================================================
// 📈 GROUP SUMMARY
// ============================================================
async function getGroupExpenseSummaryController(req, res) {
  try {
    const { groupId } = req.params;
    if (!groupId) {
      logger.warn("Get Group Summary - Group ID missing");
      return res.status(400).json({ error: "Group ID is required" });
    }

    const summary = await getGroupExpenseSummary(groupId);

    logger.info("Group summary fetched", { groupId });

    res.json(summary);
  } catch (err) {
    logger.error("Group Summary Error", { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  addExpenseController,
  updateExpenseController,
  deleteExpenseController,
  getExpensesByGroupController,
  getExpenseByIdController,
  getGroupExpenseSummaryController,
};
