"use client";

import { useState, useEffect } from "react";
import { User } from "@/types/auth"; // Updated import path
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  password: z.string().min(8, "8 caract\u00e8res minimum").or(z.literal("")).optional(),
  name: z.string().optional(),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d{8}$/.test(val),
      "Le numéro de téléphone doit contenir 8 chiffres (ex: 54806948)"
    ),
  role: z.enum(["OWNER", "STAFF"]),
});

type EditUserFormValues = z.infer<typeof formSchema>;

interface EditDialogProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onUserUpdated?: () => void;
}

export function EditDialog({
  user,
  isOpen,
  onClose,
  onUserUpdated,
}: EditDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<EditUserFormValues>({
    resolver: zodResolver(formSchema),
    values: {
      name: user?.name || "",
      phone: user?.phone || "",
      role: user?.role || "STAFF",
    },
  });

  // Reset form when user changes - fixed with useEffect
  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        phone: user.phone || "",
        role: user.role || "STAFF",
      });
    }
  }, [user, form, isOpen]);

  // Add to both EditDialog and DeleteDialog
  useEffect(() => {
    // When dialog closes, reset document body styles
    if (!isOpen) {
      // Allow a moment for transitions to complete
      const timer = setTimeout(() => {
        document.body.style.pointerEvents = "";
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSubmit = async (values: EditUserFormValues) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Échec de la mise à jour de l'utilisateur"
        );
      }

      toast.success("Utilisateur mis à jour avec succès");
      if (onUserUpdated) {
        onUserUpdated();
      }

      onClose();
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Échec de la mise à jour de l'utilisateur"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Return null when not open to fully unmount the component
  if (!isOpen || !user) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          // Add delay before calling onClose to allow cleanup
          setTimeout(() => onClose(), 0);
        }
      }}
    >
      <DialogContent
        onPointerDownOutside={(e) => {
          // Prevent events from bubbling through
          e.preventDefault();
        }}
        className="sm:max-w-[500px]"
      >
        <DialogHeader>
          <DialogTitle>Modifier l&apos;Utilisateur</DialogTitle>
          <DialogDescription>
            Mettre à jour les informations de l&apos;utilisateur. L&apos;email ne peut pas
            être modifié.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-4 py-4"
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={user.email}
              disabled
              className="bg-gray-100"
            />
            <p className="text-sm text-gray-500">
              L&apos;email ne peut pas être modifié
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nom (Optionnel)</Label>
            <Input
              id="name"
              type="text"
              {...form.register("name")}
              placeholder="Jean Dupont"
              disabled={isSubmitting}
            />
            {form.formState.errors.name && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone (Optionnel)</Label>
            <Input
              id="phone"
              type="text"
              {...form.register("phone")}
              placeholder="54806948"
              disabled={isSubmitting}
            />
            {form.formState.errors.phone && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Rôle</Label>
            <Select
              defaultValue={user.role}
              onValueChange={(value) =>
                form.setValue("role", value as "OWNER" | "STAFF")
              }
              disabled={isSubmitting}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner un rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OWNER">Propriétaire</SelectItem>
                <SelectItem value="STAFF">Personnel</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.role && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.role.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password">Nouveau mot de passe (facultatif)</Label>
            <Input id="new-password" type="password" autoComplete="new-password"
              {...form.register("password")} disabled={isSubmitting} />
            <p className="text-sm text-destructive">{form.formState.errors.password?.message}</p>
            <p className="text-sm text-muted-foreground">
              Enregistrer ces modifications d&eacute;connectera cet utilisateur de tous ses appareils.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mise à jour...
                </>
              ) : (
                "Mettre à Jour l'Utilisateur"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
