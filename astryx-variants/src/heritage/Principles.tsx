// "Our principles" on the Home page: the Order's four degrees as cards
// (Astryx Card in a Grid) — four across, 2 × 2 on tablets, stacked on phones.
// Each card: a short gold rule, then the principle, its degree and its meaning.

import * as stylex from '@stylexjs/stylex';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {degrees} from '../shared/content';

const styles = stylex.create({
  // A short rule in the theme's gold (the KofC emblem's gold), marking each
  // card the way a rule marks a plaque. Decorative only.
  goldRule: {
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'var(--color-warning)',
  },
});

type Degree = (typeof degrees)[number];

function DegreeCardBody({d}: {d: Degree}) {
  return (
    <VStack gap={3}>
      <div aria-hidden {...stylex.props(styles.goldRule)} />
      <VStack gap={1}>
        <Text type="display-3" as="h3">
          {d.principle}
        </Text>
        <Text type="supporting" color="secondary" weight="semibold">
          {d.degree.toUpperCase()}
        </Text>
      </VStack>
      <Text type="body" color="secondary">
        {d.meaning}
      </Text>
    </VStack>
  );
}

export function PrinciplesCards() {
  const isWide = useMediaQuery('(min-width: 1100px)');
  const isPhone = useMediaQuery('(max-width: 600px)');
  return (
    <Grid columns={isWide ? 4 : isPhone ? 1 : 2} gap={4}>
      {degrees.map(d => (
        <Card key={d.principle} padding={isPhone ? 5 : 6}>
          <DegreeCardBody d={d} />
        </Card>
      ))}
    </Grid>
  );
}
