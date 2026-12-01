import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getErrorMessage, listingRequestsApi } from '../api/client';
import { Button } from '../components/Button';
import { FadeIn } from '../components/motion';
import { Input } from '../components/Input';
import { Screen } from '../components/Screen';
import type { AppStackParamList } from '../navigation/types';
import type { PropertyType } from '../types';
import { colors, radii, spacing, typography } from '../theme';
import { titleCase } from '../utils/format';

type Nav = NativeStackNavigationProp<AppStackParamList, 'ListProperty'>;

const TYPES: PropertyType[] = [
  'land',
  'residential',
  'commercial',
  'industrial',
];

export function ListPropertyScreen() {
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<PropertyType>('land');
  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    state: '',
    address: '',
    pincode: '',
    totalValue: '',
    minInvestment: '25000',
    expectedReturnPercent: '12',
    areaSqft: '',
    bedrooms: '',
    bathrooms: '',
    images: '',
    amenities: '',
  });

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async () => {
    if (
      form.title.trim().length < 3 ||
      form.description.trim().length < 10 ||
      !form.city ||
      !form.state ||
      !form.address ||
      Number(form.totalValue) < 1000
    ) {
      Alert.alert(
        'Incomplete form',
        'Provide title, description (10+ chars), address fields, and a valid total value.',
      );
      return;
    }

    const images = form.images
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
    const amenities = form.amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    setLoading(true);
    try {
      await listingRequestsApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        type,
        city: form.city.trim(),
        state: form.state.trim(),
        address: form.address.trim(),
        pincode: form.pincode.trim() || undefined,
        totalValue: Number(form.totalValue),
        minInvestment: Number(form.minInvestment) || undefined,
        expectedReturnPercent: Number(form.expectedReturnPercent) || undefined,
        areaSqft: form.areaSqft ? Number(form.areaSqft) : undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        images: images.length ? images : undefined,
        amenities: amenities.length ? amenities : undefined,
      });

      Alert.alert(
        'Request submitted',
        'Your plot listing was sent for admin approval. Only admins can publish land live.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      Alert.alert('Could not submit', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <FadeIn>
        <Text style={styles.title}>Request a plot listing</Text>
        <Text style={styles.subtitle}>
          Submit jameen/plot details for admin review. Users cannot publish
          listings directly.
        </Text>
      </FadeIn>

      <Text style={styles.label}>Property type</Text>
      <View style={styles.types}>
        {TYPES.map((item) => {
          const active = type === item;
          return (
            <Pressable
              key={item}
              onPress={() => setType(item)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {titleCase(item)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Input
        label="Title"
        value={form.title}
        onChangeText={(v) => setField('title', v)}
        placeholder="e.g. Highway frontage plots, Jaipur"
      />
      <Input
        label="Description"
        value={form.description}
        onChangeText={(v) => setField('description', v)}
        placeholder="Road access, survey status, land thesis"
        multiline
        style={{ minHeight: 100, textAlignVertical: 'top', paddingTop: 12 }}
      />
      <Input
        label="Address"
        value={form.address}
        onChangeText={(v) => setField('address', v)}
      />
      <Input
        label="City"
        value={form.city}
        onChangeText={(v) => setField('city', v)}
      />
      <Input
        label="State"
        value={form.state}
        onChangeText={(v) => setField('state', v)}
      />
      <Input
        label="Pincode"
        value={form.pincode}
        onChangeText={(v) => setField('pincode', v)}
        keyboardType="number-pad"
      />
      <Input
        label="Total value (₹)"
        value={form.totalValue}
        onChangeText={(v) => setField('totalValue', v)}
        keyboardType="numeric"
        placeholder="5000000"
      />
      <Input
        label="Minimum investment (₹)"
        value={form.minInvestment}
        onChangeText={(v) => setField('minInvestment', v)}
        keyboardType="numeric"
      />
      <Input
        label="Expected annual return (%)"
        value={form.expectedReturnPercent}
        onChangeText={(v) => setField('expectedReturnPercent', v)}
        keyboardType="numeric"
      />
      <Input
        label="Area (sqft)"
        value={form.areaSqft}
        onChangeText={(v) => setField('areaSqft', v)}
        keyboardType="numeric"
      />
      {type !== 'land' ? (
        <>
          <Input
            label="Bedrooms"
            value={form.bedrooms}
            onChangeText={(v) => setField('bedrooms', v)}
            keyboardType="number-pad"
          />
          <Input
            label="Bathrooms"
            value={form.bathrooms}
            onChangeText={(v) => setField('bathrooms', v)}
            keyboardType="number-pad"
          />
        </>
      ) : null}
      <Input
        label="Image URLs"
        value={form.images}
        onChangeText={(v) => setField('images', v)}
        placeholder="One URL per line or comma-separated"
        multiline
        style={{ minHeight: 88, textAlignVertical: 'top', paddingTop: 12 }}
        hint="Paste Unsplash or CDN links of the plot"
      />
      <Input
        label="Amenities / highlights"
        value={form.amenities}
        onChangeText={(v) => setField('amenities', v)}
        placeholder="Clear title, Road access, Compound wall"
        hint="Comma-separated"
      />

      <Button
        title="Submit for admin approval"
        onPress={onSubmit}
        loading={loading}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodyMuted,
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  chipText: {
    fontWeight: '600',
    color: colors.ink,
  },
  chipTextActive: {
    color: colors.cream,
  },
});
