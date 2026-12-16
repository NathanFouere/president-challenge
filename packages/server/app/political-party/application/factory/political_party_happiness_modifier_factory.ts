import { HappinessModifierType } from '@president-challenge/shared/dist/common/happiness-modifier-type.js';
import type { SocialClassTypes } from '@president-challenge/shared/dist/social-class/social-class-types.js';
import type PoliticalParty from '#political-party/domain/models/political_party';
import PoliticalPartyHappinessModifier from '#political-party/domain/models/political_party_happiness_modifier';
import type PoliticalAffiliationLawHappinessEffect
  from '#political-party/domain/models/political_affiliation_law_happiness_effect';
import type Law from '#law/domain/model/law';
import type PoliticalAffiliationChoiceHappinessEffect
  from '#political-party/domain/models/political_affiliation_choice_happiness_effect';
import type ChoiceDefinition from '#event/domain/models/choice_definition';

export default class PoliticalPartyHappinessModifierFactory {
  readonly taxHappinessModifierColor = 'red';
  readonly choiceHappinessModifierColor = 'blue';
  readonly socialClassHappinessModifierColor = 'blue';

  public createFromLaw(law: Law, politicalAffiliationLawHappinessEffect: PoliticalAffiliationLawHappinessEffect, politicalParty: PoliticalParty): PoliticalPartyHappinessModifier {
    const happinessModifier = this.create(
      politicalParty,
      law.definition.name,
      law.definition.name,
      this.taxHappinessModifierColor,
      politicalAffiliationLawHappinessEffect.type,
      politicalAffiliationLawHappinessEffect.duration,
      politicalAffiliationLawHappinessEffect.happinessModifier,
    );
    happinessModifier.lawOriginId = law.id;
    return happinessModifier;
  }

  public createFromChoice(choiceDefinition: ChoiceDefinition, politicalAffiliationChoiceHappinessEffect: PoliticalAffiliationChoiceHappinessEffect, politicalParty: PoliticalParty): PoliticalPartyHappinessModifier {
    return this.create(
      politicalParty,
      choiceDefinition.text,
      choiceDefinition.text,
      this.choiceHappinessModifierColor,
      politicalAffiliationChoiceHappinessEffect.type,
      politicalAffiliationChoiceHappinessEffect.duration,
      politicalAffiliationChoiceHappinessEffect.happinessModifier,
    );
  }

  public createFromSocialClassHappiness(politicalParty: PoliticalParty, socialClassType: SocialClassTypes, amount: number): PoliticalPartyHappinessModifier {
    return this.create(
      politicalParty,
      'Happiness Of ' + socialClassType,
      'Happiness Of ' + socialClassType,
      this.socialClassHappinessModifierColor,
      HappinessModifierType.TEMPORARY,
      1,
      amount,
    );
  }

  private create(
    politicalParty: PoliticalParty,
    name: string,
    description: string,
    color: string,
    type: HappinessModifierType,
    duration: number | null,
    amount: number,
  ): PoliticalPartyHappinessModifier {
    const happinessModifier = new PoliticalPartyHappinessModifier();
    happinessModifier.politicalPartyId = politicalParty.id;
    happinessModifier.name = name;
    happinessModifier.description = description;
    happinessModifier.color = color;
    happinessModifier.type = type;
    if (duration) happinessModifier.duration = duration;
    happinessModifier.amount = amount;
    return happinessModifier;
  }
}
