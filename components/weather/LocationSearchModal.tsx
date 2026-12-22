import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { FlatList, Modal, View } from 'react-native';
import { ActivityIndicator, Appbar, List, Text, TextInput } from 'react-native-paper';
import { AppButton } from '@/components/AppButton';
import { AppTextInput } from '@/components/AppTextInput';

import { strings } from '@/constants/strings';
import { geocodingResultToLocation } from '@/domain/geocoding';
import type { GeocodingResult, WeatherLocation } from '@/domain/types';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { searchPlaces } from '@/services/openMeteo';
import { touchTarget, useAppTheme } from '@/theme';

const texts = strings.locationSearch;

/** Espera tras la última tecla antes de buscar (docs/3_STACK.md §3.4). */
export const SEARCH_DEBOUNCE_MS = 400;
const MIN_LENGTH = 2;

function regionAndCountry(result: GeocodingResult): string {
  return [result.admin1, result.country].filter((part) => part && part.trim() !== '').join(', ');
}

type Props = {
  onSelect: (location: WeatherLocation) => void;
  onClose: () => void;
};

/**
 * Pantalla "Buscar ubicación" (docs/4_DESIGN.md §7.5). Es un `Modal` de pantalla completa
 * sobre el formulario: así el resultado elegido vuelve al formulario sin pasar datos entre
 * rutas, y el botón Atrás de Android la cierra. Se monta al abrirla, así que siempre parte
 * con el campo vacío.
 */
export function LocationSearchModal({ onSelect, onClose }: Props) {
  const { colors } = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [text, setText] = useState('');
  const term = useDebouncedValue(text.trim(), SEARCH_DEBOUNCE_MS);
  const typed = text.trim();

  const query = useQuery({
    queryKey: ['places', term],
    queryFn: ({ signal }) => searchPlaces(term, signal),
    enabled: term.length >= MIN_LENGTH,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const waitingDebounce = typed !== term;
  let content: ReactNode;
  if (typed.length < MIN_LENGTH) {
    content = <Message text={texts.tooShort} />;
  } else if (waitingDebounce || query.isFetching) {
    content = (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
        <ActivityIndicator accessibilityLabel={texts.loading} />
        <Text variant="bodyMedium" accessibilityLiveRegion="polite">
          {texts.loading}
        </Text>
      </View>
    );
  } else if (query.isError) {
    content = (
      <View style={{ padding: 16, gap: 8, alignItems: 'flex-start' }}>
        <Text variant="bodyMedium" accessibilityLiveRegion="polite">
          {texts.error}
        </Text>
        <AppButton
          mode="text"
          onPress={() => void query.refetch()}
          testID="location-search-retry"
          accessibilityLabel={texts.retry}
        >
          {texts.retry}
        </AppButton>
      </View>
    );
  } else if (query.data && query.data.length === 0) {
    content = <Message text={texts.empty.replace('{query}', term)} />;
  } else if (query.data) {
    const results = query.data;
    content = (
      <FlatList
        data={results}
        keyExtractor={(item, index) => `${item.latitude},${item.longitude},${index}`}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <Text
            variant="labelMedium"
            accessibilityLiveRegion="polite"
            style={{ paddingHorizontal: 16, paddingTop: 8, color: colors.onSurfaceVariant }}
          >
            {results.length === 1
              ? texts.oneResult
              : texts.results.replace('{count}', String(results.length))}
          </Text>
        }
        renderItem={({ item, index }) => {
          const location = geocodingResultToLocation(item);
          return (
            <List.Item
              title={item.name}
              description={regionAndCountry(item)}
              onPress={() => {
                onSelect(location);
                onClose();
              }}
              style={{ minHeight: 56 }}
              testID={`location-result-${index}`}
              accessibilityLabel={location.name}
              accessibilityRole="button"
            />
          );
        }}
      />
    );
  }

  return (
    <Modal
      visible
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
      testID="location-search"
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Appbar.Header>
          <Appbar.BackAction
            style={touchTarget}
            onPress={onClose}
            testID="location-search-back"
            accessibilityLabel={texts.back}
          />
          <Appbar.Content title={texts.title} />
        </Appbar.Header>
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <AppTextInput
            mode="outlined"
            label={texts.input}
            value={text}
            onChangeText={setText}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            left={<TextInput.Icon icon="magnify" />}
            testID="location-search-input"
            hint={texts.input}
          />
        </View>
        {content}
      </View>
    </Modal>
  );
}

function Message({ text }: { text: string }) {
  const { colors } = useAppTheme();
  return (
    <Text
      variant="bodyMedium"
      accessibilityLiveRegion="polite"
      style={{ padding: 16, color: colors.onSurfaceVariant }}
    >
      {text}
    </Text>
  );
}
