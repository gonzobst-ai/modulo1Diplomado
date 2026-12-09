export function roundMoney(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function isValidPositiveAmount(amount) {
  const numericAmount = Number(amount);
  return Number.isFinite(numericAmount) && numericAmount > 0;
}

export function isValidDate(dateString) {
  if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
}

export function createId(prefix = "item") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function calculateTotals(movements = []) {
  let income = 0;
  let expense = 0;

  movements.forEach((movement) => {
    const amount = Number(movement.amount);
    if (!Number.isFinite(amount)) {
      return;
    }

    if (movement.type === "ingreso") {
      income += amount;
    } else if (movement.type === "gasto") {
      expense += amount;
    }
  });

  income = roundMoney(income);
  expense = roundMoney(expense);

  return {
    income,
    expense,
    balance: roundMoney(income - expense)
  };
}

export function filterMovementsByPeriod(movements = [], period = "all", referenceDate = new Date()) {
  if (period === "all") {
    return [...movements];
  }

  return movements.filter((movement) => {
    if (!isValidDate(movement.date)) {
      return false;
    }

    const date = new Date(`${movement.date}T00:00:00`);
    if (period === "month") {
      return date.getFullYear() === referenceDate.getFullYear() &&
        date.getMonth() === referenceDate.getMonth();
    }

    if (period === "year") {
      return date.getFullYear() === referenceDate.getFullYear();
    }

    return false;
  });
}

export function validateMovement(movement, categories = []) {
  const errors = {};

  if (!movement || typeof movement.description !== "string" || movement.description.trim() === "") {
    errors.description = "Ingrese una descripcion.";
  }

  if (!["ingreso", "gasto"].includes(movement?.type)) {
    errors.type = "Seleccione ingreso o gasto.";
  }

  if (!isValidPositiveAmount(movement?.amount)) {
    errors.amount = "El monto debe ser mayor que cero.";
  }

  if (!isValidDate(movement?.date)) {
    errors.date = "Ingrese una fecha valida.";
  }

  const categoryExists = categories.some((category) => category.id === movement?.categoryId);
  if (!categoryExists) {
    errors.categoryId = "Seleccione una categoria valida.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function calculateBudgetStatus(consumed, limit) {
  const numericConsumed = roundMoney(consumed);
  const numericLimit = roundMoney(limit);
  const percentage = numericLimit > 0 ? roundMoney((numericConsumed / numericLimit) * 100) : 0;
  const remaining = roundMoney(numericLimit - numericConsumed);

  let status = "Dentro del presupuesto";
  if (numericConsumed > numericLimit) {
    status = "Presupuesto excedido";
  } else if (percentage >= 80) {
    status = "Proximo al limite";
  }

  return {
    consumed: numericConsumed,
    limit: numericLimit,
    remaining,
    percentage,
    status
  };
}

export function calculateGoalProgress(goal, contributions = []) {
  const target = Number(goal?.targetAmount);
  const contributionsTotal = contributions
    .filter((contribution) => contribution.goalId === goal?.id)
    .reduce((total, contribution) => total + Number(contribution.amount || 0), 0);

  const saved = roundMoney(contributionsTotal);
  const objective = roundMoney(target);
  const percentage = objective > 0 ? roundMoney((saved / objective) * 100) : 0;

  return {
    saved,
    target: objective,
    remaining: roundMoney(Math.max(objective - saved, 0)),
    percentage: Math.min(percentage, 100),
    achieved: objective > 0 && saved >= objective
  };
}
