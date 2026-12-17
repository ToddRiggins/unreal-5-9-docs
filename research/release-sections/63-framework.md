### Framework

API Change:

- FActiveGameplayEffectsContainer::HasReceivedEffectWithPredictedKey is deprecated. Use HasReceivedEffectOfClassWithPredictedKey instead, which also takes the GameplayEffect class to match, so a received effect of a different class that shares the same prediction key no longer counts.
