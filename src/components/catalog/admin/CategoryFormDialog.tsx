"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { CATEGORY_ICON_MAP } from "@/components/catalog/CategoryIcon";
import { Field, describedBy } from "@/components/shared/Field";
import { ImageField } from "@/components/shared/ImageField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { categoryFormSchema, type CategoryFormValues } from "@/lib/catalog-validation";
import { cn } from "@/lib/utils";
import { CATEGORY_ICONS, type Category } from "@/types/catalog";

const EMPTY: CategoryFormValues = { name: "", description: "", icon: "utensils", image: "" };

// Adds a category, or edits one when `category` is given.
export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({ resolver: zodResolver(categoryFormSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) {
      reset(
        category
          ? { name: category.name, description: category.description, icon: category.icon, image: category.image ?? "" }
          : EMPTY
      );
    }
  }, [open, category, reset]);

  const save = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      api(category ? `/api/categories/${category._id}` : "/api/categories", {
        method: category ? "PATCH" : "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      toast.success(category ? "Category updated" : "Category added");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onOpenChange(false);
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't save the category")),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-leaf">{category ? "Edit category" : "Add a category"}</DialogTitle>
          <DialogDescription>Customers use categories to filter packages by the kind of event.</DialogDescription>
        </DialogHeader>

        <form id="category-form" onSubmit={handleSubmit((values) => save.mutate(values))} noValidate className="space-y-5">
          <FormField id="category-name" label="Name" placeholder="Wedding Catering" error={errors.name?.message} {...register("name")} />

          <Field id="category-description" label="Description" error={errors.description?.message}>
            <Textarea
              id="category-description"
              rows={3}
              placeholder="What kind of events this covers"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={describedBy("category-description", errors.description?.message)}
              className="bg-white"
              {...register("description")}
            />
          </Field>

          <Controller
            control={control}
            name="icon"
            render={({ field }) => (
              <fieldset>
                <legend className="text-sm font-medium">Icon</legend>
                <div role="radiogroup" aria-label="Icon" className="mt-2 grid grid-cols-6 gap-2">
                  {CATEGORY_ICONS.map((name) => {
                    const Icon = CATEGORY_ICON_MAP[name];
                    const selected = field.value === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={name.replace("-", " ")}
                        onClick={() => field.onChange(name)}
                        className={cn(
                          "flex aspect-square items-center justify-center rounded-md border bg-white text-leaf transition-colors hover:border-leaf/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                          selected && "border-leaf bg-leaf text-white hover:border-leaf"
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          />

          <Controller
            control={control}
            name="image"
            render={({ field }) => (
              <Field id="category-image" label="Image (optional)" error={errors.image?.message} hint="Upload a photo or paste a link.">
                <ImageField
                  id="category-image"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={Boolean(errors.image)}
                  describedBy={describedBy("category-image", errors.image?.message, "hint")}
                />
              </Field>
            )}
          />
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" className="h-10 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" className="h-10 px-4" disabled={save.isPending}>
            {save.isPending ? "Saving…" : category ? "Save changes" : "Add category"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
