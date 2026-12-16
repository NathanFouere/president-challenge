import { inject } from '@adonisjs/core';
import type State from '#state/domain/model/state';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import StateFinancialFlowFactory from '#state/application/factory/state_financial_flow_factory';

@inject()
export default class BudgetService {
  constructor(
    private readonly stateFinancialFlowFactory: StateFinancialFlowFactory,
  ) {
  }

  public updateStateFinancesFromBudgets(state: State, turn: number): void {
    state.applyBudgetsCost();
    state.financialFlows.push(
      ...state.budgets.map(budget => this.stateFinancialFlowFactory.createFromBudget(budget, state, turn)),
    );
  }
}
