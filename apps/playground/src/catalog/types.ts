import type { ComponentType, ReactNode } from "react";
import type { ComponentCategory, ComponentTag } from "./metadata.js";

export type PlaygroundValue = string | number | boolean | undefined;
export type PlaygroundProps = Record<string, PlaygroundValue>;

type ControlInput =
  | { readonly kind: "text" | "textarea" | "color" | "boolean" }
  | { readonly kind: "number"; readonly min?: number; readonly max?: number; readonly step?: number }
  | { readonly kind: "select"; readonly options: readonly { readonly value: string; readonly label: string }[] };

export type PlaygroundControl<Props extends object = PlaygroundProps> = ControlInput & {
  readonly key: Extract<keyof Props, string>;
  readonly label: string;
  readonly description?: string;
  /** Emit this property even when unchanged: the component requires it, or its own default differs from the Playground's. */
  readonly required?: boolean;
  /** Show and emit this property only while it has an effect. */
  readonly when?: (values: Readonly<Props>) => boolean;
  /** Replace a Playground-only choice with the component properties it stands for. */
  readonly toUsageProps?: (value: PlaygroundValue) => PlaygroundProps;
};

export interface UsageCodeDefinition<Props extends { [Key in keyof Props]: PlaygroundValue } = PlaygroundProps> {
  readonly componentName: string;
  readonly importPath: string;
  readonly cssImportPath?: string;
  readonly defaultProps: Props;
  readonly controls: readonly PlaygroundControl<Props>[];
  /** Fixed JSON values for required properties that have no control, such as a list of items. */
  readonly exampleProps?: Readonly<Record<string, unknown>>;
  /** JSX source for the component's children, one line per array item. */
  readonly exampleChildren?: (props: Props) => readonly string[];
  readonly usageNote?: string;
}

export interface UsageExample {
  readonly title: string;
  readonly code: string;
}

export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

/** What a project needs before the copied source works. */
export interface SourceSetup {
  readonly dependencies: readonly string[];
  readonly tailwind: boolean;
  /** Stylesheet next to the copied component. Without one and without Tailwind, the component needs no CSS. */
  readonly stylesheet?: string;
}

export interface PreviewCallbacks {
  /** Report a state change made inside the preview back to the controls. */
  readonly onPropChange: (key: string, value: PlaygroundValue) => void;
}

/** `package` imports from npm; `source` imports files copied into the project. */
export type UsageTarget = "package" | "source";

export interface ComponentDetailDefinition<Props extends { [Key in keyof Props]: PlaygroundValue }> {
  readonly id: string;
  /** Package subpath module under `frilcraft`, such as `"interactive"`. */
  readonly module?: string;
  readonly componentName: string;
  readonly Preview: ComponentType<Props & PreviewCallbacks>;
  readonly defaultProps: Props;
  readonly controls: readonly PlaygroundControl<Props>[];
  readonly loadSourceFiles: () => Promise<readonly SourceFile[]>;
  readonly sourceSetup: SourceSetup;
  readonly exampleProps?: Readonly<Record<string, unknown>>;
  readonly exampleChildren?: (props: Props) => readonly string[];
  /** For components with a `time` property: the timeline settings behind the preview. */
  readonly timeline?: (props: Props) => { readonly duration: number; readonly loop: boolean };
  readonly usageNote?: string;
  readonly previewHint: string;
}

export interface ComponentDetailRegistration {
  readonly defaultProps: PlaygroundProps;
  readonly controls: readonly PlaygroundControl[];
  readonly previewHint: string;
  readonly loadSourceFiles: () => Promise<readonly SourceFile[]>;
  readonly sourceSetup: SourceSetup;
  readonly render: (props: PlaygroundProps, callbacks: PreviewCallbacks) => ReactNode;
  readonly generateUsageCode: (props: PlaygroundProps, target: UsageTarget) => string;
  /** More ways to drive the component, using the same values. */
  readonly generateTimelineExamples?: (props: PlaygroundProps, target: UsageTarget) => readonly UsageExample[];
}

export interface ComponentCatalogEntry {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ComponentCategory;
  readonly tags: readonly ComponentTag[];
  readonly badges: readonly string[];
  readonly installable: boolean;
  /** Path below the Playground's public base. */
  readonly previewImage?: string;
  /** Animated artwork that replaces the static image while the card has a pointer or focus. */
  readonly motionImage?: string;
  readonly load: () => Promise<ComponentDetailRegistration>;
}
