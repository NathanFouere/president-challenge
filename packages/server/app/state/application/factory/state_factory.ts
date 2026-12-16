import State from '#state/domain/model/state';
import type StateDefinition from '#state/domain/model/state_definition';

export default class StateFactory {
  public createFromDefinition(stateDefinition: StateDefinition, gameId: number): State {
    const state = new State();
    state.economicalSituation = stateDefinition.defaultEconomicalSituation;
    state.gameId = gameId;
    state.definitionId = stateDefinition.id;
    return state;
  }
}
