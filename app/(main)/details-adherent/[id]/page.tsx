"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { Adherent } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

// Import the new DeleteAdherentDialog component
import DeleteAdherentDialog from "@/components/member/table/DeleteAdherentDialog";
import AddSubscriptionModal from "@/components/subscription/AddSubscriptionModal";

import {
  Calendar,
  CreditCard,
  Edit,
  Mail,
  MapPin,
  Phone,
  Trash,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";

export default function DetailsAdherent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [adherent, setAdherent] = useState<Adherent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAddSubscriptionModal, setShowAddSubscriptionModal] =
    useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  useEffect(() => {
    document.title = "Détails Adhérent-Tiger Gym";
  }, []);
  useEffect(() => {
    const fetchAdherent = async () => {
      try {
        const response = await fetch(`/api/adherents/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch adherent details");
        }

        if (data.success && data.adherent) {
          setAdherent(data.adherent);
        } else {
          throw new Error("Invalid response format");
        }
      } catch (err) {
        setError((err as Error).message);
        toast.error("Erreur lors du chargement des données", {
          description: (err as Error).message,
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAdherent();
    }
  }, [id]);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd MMMM yyyy", { locale: fr });
    } catch (error) {
      return "Date invalide" + error;
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getStatusColor = (status: string | undefined) => {
    if (!status) return "bg-gray-100 text-gray-500 border-gray-200";

    switch (status.toLowerCase()) {
      case "actif":
        return "bg-emerald-50 text-emerald-600 border-emerald-200";
      case "suspendu":
        return "bg-amber-50 text-amber-600 border-amber-200";
      case "expiré":
      case "expired":
        return "bg-red-50 text-red-600 border-red-200";
      default:
        return "bg-gray-100 text-gray-500 border-gray-200";
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      const response = await fetch(`/api/adherents/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete adherent");
      }

      if (data.success) {
        setShowDeleteDialog(false);
        toast.success("Adhérent supprimé avec succès", {
          description: "L'adhérent et sa photo ont été supprimés du système",
        });
        setTimeout(() => {
          router.push("/list-adherent");
        }, 1500);
      }
    } catch (err) {
      toast.error("Erreur lors de la suppression", {
        description: (err as Error).message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
  };

  const handleAddSubscriptionSuccess = () => {
    // Refresh the adherent data
    if (id) {
      const fetchAdherent = async () => {
        try {
          const response = await fetch(`/api/adherents/${id}`);
          const data = await response.json();
          if (data.success && data.adherent) {
            setAdherent(data.adherent);
          }
        } catch (err) {
          console.error("Error refreshing adherent data:", err);
        }
      };
      fetchAdherent();
    }
  };

  // Add this function to calculate remaining days
  const calculateDaysRemaining = (endDateString: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset hours to get accurate day difference
    const endDate = new Date(endDateString);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Update the getDaysRemainingStyle function to include dark theme variants
  const getDaysRemainingStyle = (days: number) => {
    if (days < 0) return "text-red-600 dark:text-red-400 font-medium";
    if (days < 7) return "text-red-500 dark:text-red-400 font-medium";
    if (days < 30) return "text-amber-500 dark:text-amber-400 font-medium";
    return "text-emerald-600 dark:text-emerald-400 font-medium";
  };

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto py-6 px-4 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 rounded-full border-2 border-black border-t-transparent animate-spin"></div>
          <p className="text-sm font-medium text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error || !adherent) {
    return (
      <div className="w-full max-w-6xl mx-auto py-6 px-4">
        <Card className="text-center py-8">
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              <p className="text-red-600 font-medium">
                {error || "Adhérent non trouvé"}
              </p>
              <Button
                onClick={() => router.push("/list-adherent")}
                variant="outline"
              >
                Retour à la liste
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-6 px-4">
      <Toaster position="top-right" className="rounded-md" />

      {/* Add Subscription Modal */}
      {adherent && (
        <AddSubscriptionModal
          open={showAddSubscriptionModal}
          onOpenChange={setShowAddSubscriptionModal}
          adherentId={adherent.id}
          adherentName={`${adherent.firstName} ${adherent.lastName}`}
          onSuccess={handleAddSubscriptionSuccess}
        />
      )}

      {/* Photo Modal */}
      {adherent?.photoUrl && (
        <Dialog open={showPhotoModal} onOpenChange={setShowPhotoModal}>
          <DialogContent className=" p-0">
            <DialogHeader className="p-6 pb-2">
              <DialogTitle className="text-lg font-semibold">
                Photo de {adherent.firstName} {adherent.lastName}
              </DialogTitle>
            </DialogHeader>
            <div className="relative px-6 pb-6">
              <div className="relative bg-muted rounded-lg overflow-hidden">
                <Image
                  src={adherent.photoUrl}
                  alt={`${adherent.firstName} ${adherent.lastName}`}
                  width={600}
                  height={600}
                  className="w-full h-auto object-cover max-h-[70vh]"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteAdherentDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        adherent={adherent}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isDeleting={isDeleting}
      />

      {/* Header with title and actions */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Détails de l&apos;Adhérent</h1>
        <div className="flex gap-3">
          <Link href={`/edit-adherent/${adherent?.id}`}>
            <Button variant="outline" size="sm" className="gap-2 h-9">
              <Edit className="h-4 w-4" />
              <span className="hidden sm:inline">Modifier</span>
            </Button>
          </Link>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDeleteClick}
            className="gap-2 h-9"
          >
            <Trash className="h-4 w-4" />
            <span className="hidden sm:inline">Supprimer</span>
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Personal Info Card */}
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-1 pt-4">
            <div className="flex items-center gap-3">
              <Avatar
                className="h-14 w-14 border-2 border-gray-100 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => adherent?.photoUrl && setShowPhotoModal(true)}
              >
                {adherent.photoUrl ? (
                  <AvatarImage
                    src={adherent.photoUrl}
                    alt={`${adherent.firstName} ${adherent.lastName}`}
                  />
                ) : (
                  <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                    {getInitials(adherent.firstName, adherent.lastName)}
                  </AvatarFallback>
                )}
              </Avatar>
              <div>
                <CardTitle className="text-xl">
                  {adherent.firstName} {adherent.lastName}
                </CardTitle>
                <CardDescription className="flex items-center gap-1 mt-0.5">
                  <span className="inline-flex items-center">
                    {adherent.sexe === "M" ? "Homme" : "Femme"}
                  </span>
                  <span className="mx-1">·</span>
                  <span>
                    Inscrit le {formatDate(adherent.createdAt.toString())}
                  </span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 pt-2">
            <h3 className="text-base font-semibold mb-3 pb-1 border-b">
              Informations personnelles
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                <Mail className="h-5 w-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-gray-600">{adherent.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                <Phone className="h-5 w-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="font-medium">Téléphone</p>
                  <p className="text-gray-600">{adherent.phone}</p>
                </div>
              </div>

              <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="font-medium">Adresse</p>
                  <p className="text-gray-600">{adherent.Address}</p>
                </div>
              </div>

              <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                <Calendar className="h-5 w-5 text-gray-500 mt-0.5" />
                <div>
                  <p className="font-medium">Date de naissance</p>
                  <p className="text-gray-600">
                    {formatDate(adherent.birthDate.toString())}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Card */}
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-1 pt-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Abonnement</CardTitle>
              {adherent.subscription && (
                <Badge
                  variant="outline"
                  className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(
                    adherent.subscription.status
                  )}`}
                >
                  <span className="flex items-center">
                    <span
                      className={`mr-1.5 h-2 w-2 rounded-full ${
                        adherent.subscription.status.toLowerCase() === "actif"
                          ? "bg-emerald-500"
                          : adherent.subscription.status.toLowerCase() ===
                            "suspendu"
                          ? "bg-amber-500"
                          : "bg-red-500"
                      }`}
                    ></span>
                    {adherent.subscription.status}
                  </span>
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex-1 pt-2">
            {adherent.subscription ? (
              <div className="h-full flex flex-col">
                {/* Plan Information Section */}
                <div className="mb-4">
                  <h3 className="text-base font-semibold mb-3 pb-1 border-b">
                    Détails de l&apos;abonnement
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                      <CreditCard className="h-5 w-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Plan</p>
                        <p className="text-gray-600 text-lg font-medium">
                          {adherent.subscription.plan}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-[24px_1fr] gap-2 items-start">
                      <div className="h-5 w-5 flex items-center justify-center bg-gray-100 rounded-full">
                        <span className="text-xs font-bold text-gray-600">
                          DT
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">Prix</p>
                        <div className="flex items-center gap-2">
                          <p className="text-gray-600">
                            {adherent.subscription.price} DT
                          </p>
                          {adherent.subscription.remaining > 0 && (
                            <span className="text-amber-600 text-sm font-medium">
                              (Reste: {adherent.subscription.remaining} DT à
                              payer)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Time Period Section */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
                    Période d&apos;abonnement
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded-lg">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Date de début
                        </p>
                        <p className="font-medium text-gray-700 dark:text-gray-200">
                          {formatDate(
                            adherent.subscription.startDate.toString()
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Date d&apos;expiration
                        </p>
                        <p className="font-medium text-gray-700 dark:text-gray-200">
                          {formatDate(adherent.subscription.endDate.toString())}
                        </p>
                      </div>
                    </div>

                    {/* Remaining days indicator with dark theme support */}
                    {adherent.subscription.status.toLowerCase() === "actif" && (
                      <div className="mt-2 pt-1.5 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-center">
                          {(() => {
                            const daysRemaining = calculateDaysRemaining(
                              adherent.subscription.endDate.toString()
                            );
                            const style = getDaysRemainingStyle(daysRemaining);

                            if (daysRemaining < 0) {
                              return (
                                <p className={style}>
                                  Expiré depuis {Math.abs(daysRemaining)} jours
                                </p>
                              );
                            } else if (daysRemaining === 0) {
                              return (
                                <p className="text-red-600 dark:text-red-400 font-medium">
                                  Expire aujourd`&apos;`hui
                                </p>
                              );
                            } else if (daysRemaining === 1) {
                              return (
                                <p className="text-red-500 dark:text-red-400 font-medium">
                                  Expire demain
                                </p>
                              );
                            } else {
                              return (
                                <p className={style}>
                                  {daysRemaining} jours restants
                                </p>
                              );
                            }
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Options Section */}
                <div className="pt-2 border-t mt-auto">
                  <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2">
                    Options incluses
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {adherent.subscription.hasCardioMusculation && (
                      <Badge className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 py-1.5">
                        Cardio & Musculation
                      </Badge>
                    )}
                    {adherent.subscription.hasCours && (
                      <Badge className="bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100 py-1.5">
                        Cours collectifs
                      </Badge>
                    )}
                    {!adherent.subscription.hasCardioMusculation &&
                      !adherent.subscription.hasCours && (
                        <span className="text-gray-500 text-sm italic">
                          Aucune option sélectionnée
                        </span>
                      )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 px-4 bg-gray-50 rounded-md text-center h-full flex flex-col justify-center">
                <p className="text-gray-500">Aucun abonnement actif</p>
                <Button
                  size="sm"
                  onClick={() => setShowAddSubscriptionModal(true)}
                  className="mt-4"
                >
                  Ajouter un abonnement
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
