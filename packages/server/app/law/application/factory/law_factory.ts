import Law from '#law/domain/model/law';
import type LawDefinition from '#law/domain/model/law_definition';

export default class LawFactory {
  public createFromDefinition(lawDefinition: LawDefinition, gameId: number): Law {
    const law = new Law();
    law.definitionId = lawDefinition.id;
    law.gameId = gameId;
    law.voted = lawDefinition.votedByDefault;
    return law;
  }
}
