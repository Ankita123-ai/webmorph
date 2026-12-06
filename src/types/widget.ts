import type { ComponentType } from 'react';

export type WidgetSize = 'compact' | 'standard' | 'expanded';

export type WidgetCategory =
  | 'revenue'
  | 'reliability'
  | 'risk'
  | 'settlement'
  | 'merchants';

export interface WidgetProps {
  size: WidgetSize;
}

export interface WidgetRegistryEntry {
  id: string;
  title: string;
  subtitle: string;
  category: WidgetCategory;
  component: ComponentType<WidgetProps>;
  tags: string[];
  supportedSizes: WidgetSize[];
  baseWeight: number;
  defaultSize: WidgetSize;
}
