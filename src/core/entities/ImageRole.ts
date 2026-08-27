export const ImageRole = {
  Person: "person",
  Product: "product",
} as const;

export type ImageRole = (typeof ImageRole)[keyof typeof ImageRole];

export class ImageRoleDescriptor {
  private static readonly labels: Record<ImageRole, string> = {
    [ImageRole.Person]: "Фото человека",
    [ImageRole.Product]: "Фото вещи",
  };

  private static readonly hints: Record<ImageRole, string> = {
    [ImageRole.Person]: "В полный рост, лицом к камере",
    [ImageRole.Product]: "Вещь целиком, на светлом фоне",
  };

  static label(role: ImageRole): string {
    return ImageRoleDescriptor.labels[role];
  }

  static hint(role: ImageRole): string {
    return ImageRoleDescriptor.hints[role];
  }

  static all(): readonly ImageRole[] {
    return [ImageRole.Person, ImageRole.Product];
  }
}
