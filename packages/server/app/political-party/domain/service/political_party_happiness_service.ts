import { inject } from '@adonisjs/core';
import { SocialClassTypes } from '@president-challenge/shared/dist/social-class/social-class-types.js';
import type PoliticalParty from '#political-party/domain/models/political_party';
import type { SocialClassesPerType } from '#game/application/service/turn-service/load_turn_data_context_service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import SocialClassesAverageHappinessCalculatorService
  from '#social-class/domain/service/social_classes_average_happiness_calculator_service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import PoliticalPartyHappinessModifierFactory from '#political-party/application/factory/political_party_happiness_modifier_factory';
import politicalPartySocialClassHappiness from '#game-config/political-party/political-party-social-class-happiness-modifier.json' with { type: 'json' };
import type SocialClass from '#social-class/domain/models/social_class';

@inject()
export default class PoliticalPartyHappinessService {
  constructor(
    private readonly politicalPartyHappinessModifierFactory: PoliticalPartyHappinessModifierFactory,
    private readonly socialClassesAverageHappinessCalculatorService: SocialClassesAverageHappinessCalculatorService,
  ) {
  }

  public updatePoliticalPartiesHappiness(politicalParties: PoliticalParty[], socialClassesPerType: SocialClassesPerType): void {
    politicalParties.forEach((politicalParty: PoliticalParty) => {
      this.changePoliticalPartiesHappinessThroughtSocialClassesHappiness(politicalParty, socialClassesPerType);
    });
  }

  private changePoliticalPartiesHappinessThroughtSocialClassesHappiness(politicalParty: PoliticalParty, socialClassesPerType: SocialClassesPerType): void {
    this.fromSocialClassType(politicalParty, socialClassesPerType.businessOwner, SocialClassTypes.BUSINESS_OWNER);
    this.fromSocialClassType(politicalParty, socialClassesPerType.workingClass, SocialClassTypes.MIDDLE_CLASS);
    this.fromSocialClassType(politicalParty, socialClassesPerType.middleClass, SocialClassTypes.WORKING_CLASS);
  }

  private fromSocialClassType(politicalParty: PoliticalParty, socialClasses: SocialClass[], socialClassType: SocialClassTypes) {
    const socialClassAverageHappiness = this.socialClassesAverageHappinessCalculatorService.calculateAverageHappiness(socialClasses);
    const politicalPartyModifierRatioForSocialClass = politicalPartySocialClassHappiness[politicalParty.definition.affiliation][socialClassType];
    const processedAmount = socialClassAverageHappiness * politicalPartyModifierRatioForSocialClass;
    const happinessModifier = this.politicalPartyHappinessModifierFactory.createFromSocialClassHappiness(politicalParty, socialClassType, processedAmount);
    politicalParty.happinessModifiers.push(happinessModifier);
  }
}
