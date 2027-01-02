import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { OptionRow } from '@/components/option-row';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { TimeRow } from '@/components/time-row';
import { Spacing } from '@/constants/theme';
import { useDatabaseRead } from '@/hooks/use-database-read';
import { useLanguage } from '@/hooks/use-language';
import { MAX_EXTRA_TIMES } from '@/services/extra-messages';
import { requestNotificationAccess } from '@/services/notifications';
import {
  getPersonalChoices,
  type PersonalChoices,
  savePersonalChoices,
} from '@/services/personal-choices';
import { IS_SUBSCRIBED } from '@/services/subscription';
import type { TimeOfDay } from '@/types/notifications';

/** Offered one after another when someone adds a message. */
const SUGGESTED_TIMES = [
  '12:00',
  '15:00',
  '18:00',
  '10:00',
  '13:30',
  '16:30',
  '19:30',
  '11:00',
];

export default function PersonaliseScreen() {
  const choices = useDatabaseRead(getPersonalChoices);
  const { common, personalise: text } = useLanguage().text;

  return (
    <Screen hasHeader>
      {choices.status === 'loading' && <LoadingMessage label={text.loading} />}
      {choices.status === 'error' && (
        <StateMessage
          title={text.errorTitle}
          text={common.dataIsSafe}
          actionLabel={common.tryAgain}
          onAction={choices.retry}
        />
      )}
      {choices.status === 'ready' && (
        <ChoicesForm allIds={choices.data.allIds} saved={choices.data.saved} />
      )}
    </Screen>
  );
}

type ChoicesFormProps = {
  allIds: string[];
  saved: PersonalChoices;
};

/** Anyone can try the choices. Only a subscriber can save them. */
function ChoicesForm({ allIds, saved }: ChoicesFormProps) {
  const db = useSQLiteContext();
  const { personalise: text, religions, settings } = useLanguage().text;
  const [chosenIds, setChosenIds] = useState(saved.religionIds);
  const [extraTimes, setExtraTimes] = useState(saved.extraTimes);
  const [status, setStatus] = useState<'editing' | 'saving' | 'saved'>(
    'editing',
  );

  function toggleReligion(id: string) {
    setStatus('editing');
    setChosenIds((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  function changeTimes(times: TimeOfDay[]) {
    if (new Set(times).size !== times.length) {
      Alert.alert(text.sameTimeTitle, text.sameTimeText);
      return;
    }
    setStatus('editing');
    setExtraTimes([...times].sort());
  }

  function addTime() {
    const time = SUGGESTED_TIMES.find((option) => !extraTimes.includes(option));
    if (time) changeTimes([...extraTimes, time]);
  }

  async function save() {
    setStatus('saving');
    try {
      if (extraTimes.length > 0) await requestNotificationAccess(db);
      await savePersonalChoices(db, { religionIds: chosenIds, extraTimes });
      setStatus('saved');
    } catch (error) {
      console.error('Could not save the choices', error);
      setStatus('editing');
      Alert.alert(settings.notSavedTitle, text.notSavedText);
    }
  }

  return (
    <>
      <Card>
        <AppText variant="heading">{text.noteTitle}</AppText>
        <AppText>{text.noteText}</AppText>
      </Card>

      <View style={styles.section}>
        <AppText variant="heading">{text.religionsTitle}</AppText>
        <Card style={styles.options}>
          {allIds.map((id) => (
            <OptionRow
              key={id}
              multiple
              label={religions[id] ?? id}
              selected={chosenIds.includes(id)}
              onPress={() => toggleReligion(id)}
            />
          ))}
        </Card>
        {chosenIds.length === 0 && (
          <AppText accessibilityLiveRegion="polite" variant="caption">
            {text.chooseOne}
          </AppText>
        )}
      </View>

      <View style={styles.section}>
        <AppText variant="heading">{text.extraTitle}</AppText>
        <AppText variant="caption" tone="textSecondary">
          {text.extraText}
        </AppText>
        {extraTimes.length > 0 && (
          <Card style={styles.times}>
            {extraTimes.map((time, index) => (
              <View key={time} style={styles.timeRow}>
                <View style={styles.time}>
                  <TimeRow
                    label={text.extraLabel(index + 1)}
                    accessibilityLabel={text.extraLabel(index + 1)}
                    time={time}
                    onChange={(changed) =>
                      changeTimes(
                        extraTimes.map((other) =>
                          other === time ? changed : other,
                        ),
                      )
                    }
                  />
                </View>
                <IconButton
                  icon="remove"
                  label={text.removeLabel(index + 1)}
                  onPress={() =>
                    changeTimes(extraTimes.filter((other) => other !== time))
                  }
                />
              </View>
            ))}
          </Card>
        )}
        {extraTimes.length < MAX_EXTRA_TIMES && (
          <Button label={text.addMessage} onPress={addTime} />
        )}
      </View>

      <View style={styles.section}>
        {IS_SUBSCRIBED ? (
          <Button
            icon={status === 'saved' ? 'check' : undefined}
            label={status === 'saved' ? text.savedButton : text.save}
            disabled={status === 'saving' || chosenIds.length === 0}
            onPress={() => void save()}
          />
        ) : (
          <Button label={text.comingSoon} disabled />
        )}
        <AppText
          accessibilityLiveRegion="polite"
          variant="caption"
          tone="textSecondary"
        >
          {!IS_SUBSCRIBED && text.comingSoonText}
          {status === 'saved' && text.savedText}
        </AppText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.md,
  },
  options: {
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  times: {
    paddingVertical: Spacing.sm,
    gap: 0,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  time: {
    flex: 1,
  },
});
