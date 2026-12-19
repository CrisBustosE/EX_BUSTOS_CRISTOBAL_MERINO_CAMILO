import { parseISO } from 'date-fns';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { Calendar, LocaleConfig, type DateData } from 'react-native-calendars';
import { IconButton, Text } from 'react-native-paper';

import { dayAnnouncement } from '@/domain/dateFormat';
import { dayKey } from '@/domain/eventGrouping';
import { strings } from '@/constants/strings';
import { touchTarget, useAppTheme } from '@/theme';

LocaleConfig.locales.es = {
  monthNames: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ],
  monthNamesShort: [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ],
  dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  dayNamesShort: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
  today: 'Hoy',
};
LocaleConfig.defaultLocale = 'es';

type HeaderProps = {
  month: { toString: (format: string) => string };
  addMonth: (n: number) => void;
};

/**
 * Encabezado propio: el de la librería es un único elemento "ajustable" que oculta sus flechas
 * a TalkBack y cuyas acciones están en inglés. Aquí cada flecha es un botón con etiqueta en
 * español de 48 dp.
 */
function CalendarHeader({ month, addMonth }: HeaderProps) {
  const { colors } = useAppTheme();
  const names = LocaleConfig.locales.es.dayNamesShort;

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton
          icon="chevron-left"
          iconColor={colors.primary}
          style={touchTarget}
          onPress={() => addMonth(-1)}
          accessibilityLabel={strings.calendar.previousMonth}
          testID="calendar-prev-month"
        />
        <Text variant="titleMedium" accessibilityRole="header">
          {month.toString('MMMM yyyy')}
        </Text>
        <IconButton
          icon="chevron-right"
          iconColor={colors.primary}
          style={touchTarget}
          onPress={() => addMonth(1)}
          accessibilityLabel={strings.calendar.nextMonth}
          testID="calendar-next-month"
        />
      </View>
      <View
        style={{ flexDirection: 'row', paddingVertical: 8 }}
        importantForAccessibility="no-hide-descendants"
      >
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <Text
            key={i}
            variant="labelMedium"
            style={{ flex: 1, textAlign: 'center', color: colors.onSurfaceVariant }}
          >
            {names[i]}
          </Text>
        ))}
      </View>
    </View>
  );
}

type Props = {
  /** Día seleccionado, `yyyy-MM-dd`. */
  selected: string;
  /** Cantidad de eventos por día (`yyyy-MM-dd`) del mes visible. */
  counts: ReadonlyMap<string, number>;
  onSelect: (day: string) => void;
  onMonthChange: (month: Date) => void;
};

/**
 * Calendario mensual con el tema MD3 (docs/4_DESIGN.md §7.2): lunes primero, en español, punto
 * bajo los días con eventos. Cada día es un único elemento accesible que anuncia
 * "17 de diciembre, 2 eventos".
 */
export function MonthCalendar({ selected, counts, onSelect, onMonthChange }: Props) {
  const { colors, dark } = useAppTheme();
  const today = dayKey(new Date());

  // El componente de día se recrea solo cuando cambian los datos que dibuja.
  const Day = useMemo(
    () =>
      function Day({ date }: { date?: DateData }) {
        if (!date) return null;
        const isSelected = date.dateString === selected;
        const isToday = date.dateString === today;
        const count = counts.get(date.dateString) ?? 0;
        const foreground = isSelected ? colors.onPrimary : colors.onSurface;

        return (
          <Pressable
            onPress={() => onSelect(date.dateString)}
            accessibilityRole="button"
            accessibilityLabel={dayAnnouncement(parseISO(date.dateString), count)}
            accessibilityState={{ selected: isSelected }}
            testID={`calendar-day-${date.dateString}`}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isSelected ? colors.primary : 'transparent',
              borderWidth: isToday && !isSelected ? 1 : 0,
              borderColor: colors.primary,
            }}
          >
            <Text style={{ color: foreground, fontVariant: ['tabular-nums'] }}>{date.day}</Text>
            <View
              style={{
                width: 5,
                height: 5,
                borderRadius: 2.5,
                backgroundColor:
                  count > 0 ? (isSelected ? colors.onPrimary : colors.primary) : 'transparent',
              }}
            />
          </Pressable>
        );
      },
    [selected, today, counts, onSelect, colors],
  );

  return (
    <Calendar
      // react-native-calendars solo lee `theme` al montarse: se remonta al cambiar claro/oscuro.
      key={dark ? 'dark' : 'light'}
      firstDay={1}
      hideExtraDays
      dayComponent={Day}
      customHeader={CalendarHeader}
      onMonthChange={(month) => onMonthChange(new Date(month.year, month.month - 1, 1))}
      theme={{
        calendarBackground: colors.background,
        textSectionTitleColor: colors.onSurfaceVariant,
        monthTextColor: colors.onSurface,
        arrowColor: colors.primary,
        textMonthFontWeight: '500',
      }}
      testID="month-calendar"
    />
  );
}
