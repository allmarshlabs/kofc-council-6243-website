// "Our principles" on the Home page: the Order's four degrees as cards
// (Astryx Card in a Grid) — four across, 2 × 2 on tablets, stacked on phones.
// Each card: blackletter numeral, principle, degree, then its meaning.

import * as stylex from '@stylexjs/stylex';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {degrees} from '../shared/content';

const styles = stylex.create({
  // Blackletter numeral as the card's seal; same face as the principle name.
  cardNumeral: {lineHeight: 1},
});

type Degree = (typeof degrees)[number];

function DegreeCardBody({d}: {d: Degree}) {
  return (
    <VStack gap={3}>
      <Text type="display-2" color="secondary" aria-hidden xstyle={styles.cardNumeral}>
        {d.numeral}
      </Text>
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
