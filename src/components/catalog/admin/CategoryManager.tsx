"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage, publicApi } from "@/lib/api";
import { pluralize } from "@/lib/format";
import type { ApiResponse, Category } from "@/types/catalog";
import { CategoryFormDialog } from "./CategoryFormDialog";

export function CategoryManager() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => publicApi<ApiResponse<Category[]>>("/api/categories").then((r) => r.data),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(errorMessage(error, "Couldn't delete the category"));
      setDeleting(null);
    },
  });

  function openForm(category: Category | null) {
    setEditing(category);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeader
        title="Catering categories"
        description="Customers filter packages by these categories. A category that has packages can't be deleted."
        actions={
          <Button className="h-10 px-4" onClick={() => openForm(null)}>
            <Plus /> Add category
          </Button>
        }
      />

      {categories.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : categories.isError ? (
        <QueryError error={categories.error} retry={() => categories.refetch()} />
      ) : categories.data.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No categories yet"
          description="Add the kinds of events caterers serve, such as weddings or corporate lunches. Managers pick one for each package."
          action={
            <Button className="h-10 px-4" onClick={() => openForm(null)}>
              <Plus /> Add category
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.data.map((category) => (
            <li key={category._id} className="flex flex-col overflow-hidden rounded-xl border bg-white">
              <div className="flex items-start gap-4 p-5">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-mist text-leaf">
                  {category.image ? (
                    <RemoteImage src={category.image} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <CategoryIcon name={category.icon} className="size-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg leading-snug text-leaf">{category.name}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {pluralize(category.packageCount ?? 0, "public package")}
                  </p>
                </div>
              </div>
              <p className="line-clamp-3 flex-1 px-5 text-sm text-ink/80">{category.description}</p>
              <div className="mt-4 flex justify-end gap-1 border-t px-3 py-2">
                <Button variant="ghost" onClick={() => openForm(category)}>
                  <Pencil /> Edit
                </Button>
                <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDeleting(category)}>
                  <Trash2 /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CategoryFormDialog open={formOpen} onOpenChange={setFormOpen} category={editing} />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "category"}?`}
        description="Customers won't see this category anymore. You can only delete a category that no package uses."
        confirmLabel="Delete category"
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting._id)}
      />
    </>
  );
}
