import type Tax from '#tax/domain/model/tax';
import StateFinancialFlow from '#state/domain/model/state_financial_flow';
import type State from '#state/domain/model/state';
import type Budget from '#budget/domain/model/budget';

export default class StateFinancialFlowFactory {
  public createFromTax(tax: Tax, amount: number, state: State, turn: number): StateFinancialFlow {
    return this.create(amount, tax.definition.color, tax.definition.name, state, turn);
  }

  public createFromSector(generatedRevenue: number, state: State, turn: number): StateFinancialFlow {
    return this.create(generatedRevenue, 'green', 'Sectors', state, turn);
  }

  public createFromBudget(budget: Budget, state: State, turn: number): StateFinancialFlow {
    return this.create(-budget.level, budget.definition.color, budget.definition.name, state, turn);
  }

  private create(amount: number, color: string, name: string, state: State, turn: number): StateFinancialFlow {
    const financialFlow = new StateFinancialFlow();
    financialFlow.amount = amount;
    financialFlow.color = color;
    financialFlow.name = name;
    financialFlow.turn = turn;
    financialFlow.stateId = state.id;
    return financialFlow;
  }
}
