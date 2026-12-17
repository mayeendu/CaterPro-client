"use client";

import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { PrintedMenu } from "@/components/catalog/PrintedMenu";
import { Field, describedBy } from "@/components/shared/Field";
import { ImageField } from "@/components/shared/ImageField";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage, publicApi } from "@/lib/api";
import { packageFormSchema, toPackagePayload, type PackageFormValues } from "@/lib/catalog-validation";
import { formatBDT } from "@/lib/format";
import { FOOD_CATEGORIES, type ApiResponse, type Category, type PackageDetail } from "@/types/catalog";

const BLANK_ITEM = { name: "", description: "", foodCategory: "Main Course", image: "" } as const;

export function packageToFormValues(pkg: PackageDetail): PackageFormValues {
  return {
    name: pkg.name,
    description: pkg.description,
    categoryId: pkg.categoryId,
    images: pkg.images.map((url) => ({ url })),
    pricePerPerson: pkg.pricePerPerson,
    minGuests: pkg.minGuests,
    additionalInfo: pkg.additionalInfo ?? "",
    isAvailable: pkg.isAvailable,
    menuItems: pkg.menuItems.map((item) => ({
      name: item.name,
      description: item.description,
      foodCategory: item.foodCategory,
      image: item.image ?? "",
    })),
  };
}

const EMPTY: PackageFormValues = {
  name: "",
  description: "",
  categoryId: "",
  images: [{ url: "" }],
  pricePerPerson: undefined as unknown as number,
  minGuests: undefined as unknown as number,
  additionalInfo: "",
  isAvailable: true,
  menuItems: [{ ...BLANK_ITEM }],
};

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-white p-5 sm:p-6">
      <h2 className="text-lg text-leaf">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

// Live preview of the menu as customers will see it.
function MenuPreview({ control }: { control: Control<PackageFormValues> }) {
  const [name, menuItems, price, minGuests] = useWatch({
    control,
    name: ["name", "menuItems", "pricePerPerson", "minGuests"],
  });
  const subtitle = [
    Number.isFinite(price) && price > 0 ? `${formatBDT(price)} per guest` : null,
    Number.isFinite(minGuests) && minGuests > 0 ? `from ${minGuests} guests` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="lg:sticky lg:top-24">
      <p className="mb-3 text-sm font-medium text-muted-foreground">How customers see your menu</p>
      <PrintedMenu compact title={name || "Your package"} subtitle={subtitle || undefined} items={menuItems ?? []} />
    </div>
  );
}

export function PackageForm({
  packageId,
  initialValues,
  backHref,
}: {
  packageId?: string;
  initialValues?: PackageFormValues;
  backHref: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const editing = Boolean(packageId);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => publicApi<ApiResponse<Category[]>>("/api/categories").then((r) => r.data),
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: initialValues ?? EMPTY,
  });
  const images = useFieldArray({ control, name: "images" });
  const menu = useFieldArray({ control, name: "menuItems" });

  const save = useMutation({
    mutationFn: (values: PackageFormValues) =>
      api<ApiResponse<{ _id: string }>>(editing ? `/api/packages/${packageId}` : "/api/packages", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(toPackagePayload(values)),
      }),
    onSuccess: () => {
      toast.success(editing ? "Package updated" : "Package created");
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      router.push(backHref);
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't save the package")),
  });

  const categoryItems = (categories.data ?? []).map((c) => ({ value: c._id, label: c.name }));
  const foodItems = FOOD_CATEGORIES.map((c) => ({ value: c, label: c }));

  return (
    <form
      onSubmit={handleSubmit(
        (values) => save.mutate(values),
        () => toast.error("Some fields need attention")
      )}
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <div className="min-w-0 space-y-6">
        <Section title="Package details" description="What customers read first on the package page.">
          <FormField id="pkg-name" label="Package name" placeholder="Classic Wedding Feast" error={errors.name?.message} {...register("name")} />

          <Field id="pkg-description" label="Description" error={errors.description?.message} hint="At least 20 characters.">
            <Textarea
              id="pkg-description"
              rows={4}
              className="bg-white"
              placeholder="What's included, the style of service, and who it suits"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describedBy("pkg-description", errors.description?.message, "hint")}
              {...register("description")}
            />
          </Field>

          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Field id="pkg-category" label="Catering category" error={errors.categoryId?.message}>
                <Select items={categoryItems} value={field.value || null} onValueChange={(v) => field.onChange(v ?? "")}>
                  <SelectTrigger
                    id="pkg-category"
                    size="lg"
                    className="w-full bg-white"
                    aria-invalid={Boolean(errors.categoryId)}
                    aria-describedby={describedBy("pkg-category", errors.categoryId?.message)}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder={categories.isPending ? "Loading categories…" : "Choose a category"} />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryItems.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="pkg-price"
              label="Price per person (BDT)"
              type="number"
              inputMode="numeric"
              min={50}
              step={1}
              placeholder="850"
              error={errors.pricePerPerson?.message}
              hint="Customers pay this × their guest count."
              {...register("pricePerPerson", { valueAsNumber: true })}
            />
            <FormField
              id="pkg-min-guests"
              label="Minimum guests"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="50"
              error={errors.minGuests?.message}
              {...register("minGuests", { valueAsNumber: true })}
            />
          </div>

          <Field id="pkg-info" label="Additional information (optional)" error={errors.additionalInfo?.message}>
            <Textarea
              id="pkg-info"
              rows={3}
              className="bg-white"
              placeholder="Service staff, cutlery, setup time, delivery area…"
              aria-invalid={Boolean(errors.additionalInfo)}
              {...register("additionalInfo")}
            />
          </Field>
        </Section>

        <Section title="Photos" description="Up to 5 images. The first one is the cover on package cards.">
          <ul className="space-y-3">
            {images.fields.map((field, index) => (
              <li key={field.id}>
                <Controller
                  control={control}
                  name={`images.${index}.url`}
                  render={({ field: f }) => (
                    <div className="space-y-1">
                      <label htmlFor={`pkg-image-${index}`} className="text-sm font-medium">
                        {index === 0 ? "Cover image" : `Image ${index + 1}`}
                      </label>
                      <ImageField
                        id={`pkg-image-${index}`}
                        value={f.value}
                        onChange={f.onChange}
                        invalid={Boolean(errors.images?.[index]?.url)}
                        describedBy={errors.images?.[index]?.url ? `pkg-image-${index}-error` : undefined}
                        onRemove={images.fields.length > 1 ? () => images.remove(index) : undefined}
                      />
                      {errors.images?.[index]?.url && (
                        <p id={`pkg-image-${index}-error`} className="text-sm text-destructive">
                          {errors.images[index]?.url?.message}
                        </p>
                      )}
                    </div>
                  )}
                />
              </li>
            ))}
          </ul>
          {errors.images?.root?.message || errors.images?.message ? (
            <p className="text-sm text-destructive">{errors.images?.root?.message ?? errors.images?.message}</p>
          ) : null}
          {images.fields.length < 5 && (
            <Button type="button" variant="outline" className="h-9 px-3" onClick={() => images.append({ url: "" })}>
              <ImagePlus /> Add another image
            </Button>
          )}
        </Section>

        <Section
          title={`Menu (${menu.fields.length} ${menu.fields.length === 1 ? "item" : "items"})`}
          description="Every dish included in this package. Customers see the full menu before they book."
        >
          <ol className="space-y-4">
            {menu.fields.map((field, index) => {
              const itemErrors = errors.menuItems?.[index];
              const base = `menu-${index}`;
              return (
                <li key={field.id} className="@container rounded-lg border bg-rice p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-leaf">Item {index + 1}</p>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={index === 0}
                        onClick={() => menu.move(index, index - 1)}
                        aria-label={`Move item ${index + 1} up`}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={index === menu.fields.length - 1}
                        onClick={() => menu.move(index, index + 1)}
                        aria-label={`Move item ${index + 1} down`}
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        disabled={menu.fields.length === 1}
                        onClick={() => menu.remove(index)}
                        aria-label={`Remove item ${index + 1}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-4 @lg:grid-cols-[minmax(0,1fr)_11rem]">
                    <FormField
                      id={`${base}-name`}
                      label="Item name"
                      placeholder="Kacchi biryani"
                      error={itemErrors?.name?.message}
                      {...register(`menuItems.${index}.name`)}
                    />
                    <Controller
                      control={control}
                      name={`menuItems.${index}.foodCategory`}
                      render={({ field: f }) => (
                        <Field id={`${base}-course`} label="Food category" error={itemErrors?.foodCategory?.message}>
                          <Select items={foodItems} value={f.value} onValueChange={(v) => v && f.onChange(v)}>
                            <SelectTrigger id={`${base}-course`} size="lg" className="w-full bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {foodItems.map((c) => (
                                <SelectItem key={c.value} value={c.value}>
                                  {c.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </Field>
                      )}
                    />
                  </div>
                  <Field id={`${base}-description`} label="Short description" error={itemErrors?.description?.message} className="mt-4 space-y-1.5">
                    <Textarea
                      id={`${base}-description`}
                      rows={2}
                      className="min-h-0 bg-white"
                      placeholder="Fragrant basmati rice layered with tender mutton"
                      aria-invalid={Boolean(itemErrors?.description)}
                      aria-describedby={describedBy(`${base}-description`, itemErrors?.description?.message)}
                      {...register(`menuItems.${index}.description`)}
                    />
                  </Field>
                  <Controller
                    control={control}
                    name={`menuItems.${index}.image`}
                    render={({ field: f }) => (
                      <Field id={`${base}-image`} label="Item image (optional)" error={itemErrors?.image?.message} className="mt-4 space-y-1.5">
                        <ImageField
                          id={`${base}-image`}
                          value={f.value}
                          onChange={f.onChange}
                          invalid={Boolean(itemErrors?.image)}
                          describedBy={describedBy(`${base}-image`, itemErrors?.image?.message)}
                        />
                      </Field>
                    )}
                  />
                </li>
              );
            })}
          </ol>
          {(errors.menuItems?.root?.message || errors.menuItems?.message) && (
            <p className="text-sm text-destructive">{errors.menuItems?.root?.message ?? errors.menuItems?.message}</p>
          )}
          {menu.fields.length < 50 && (
            <Button type="button" variant="outline" className="h-10 w-full border-dashed" onClick={() => menu.append({ ...BLANK_ITEM })}>
              <Plus /> Add menu item
            </Button>
          )}
        </Section>

        <Section title="Availability" description="Unavailable packages stay in your list but customers can't find or book them.">
          <Controller
            control={control}
            name="isAvailable"
            render={({ field }) => (
              <label htmlFor="pkg-available" className="flex items-center justify-between gap-4">
                <span>
                  <span className="block font-medium">Open for bookings</span>
                  <span className="block text-sm text-muted-foreground">
                    {field.value ? "Customers can see and book this package." : "Hidden from customers for now."}
                  </span>
                </span>
                <Switch id="pkg-available" checked={field.value} onCheckedChange={field.onChange} />
              </label>
            )}
          />
        </Section>

        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" className="h-10 px-4" onClick={() => router.push(backHref)}>
            Cancel
          </Button>
          <Button type="submit" className="h-10 px-5" disabled={save.isPending || (editing && !isDirty)}>
            {save.isPending ? "Saving…" : editing ? "Save changes" : "Create package"}
          </Button>
        </div>
      </div>

      <aside className="hidden lg:block">
        <MenuPreview control={control} />
      </aside>
    </form>
  );
}
