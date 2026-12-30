"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth";
import { apiRequest } from "@/lib/api";
import type { WeddingService } from "@/lib/services";

const emptyFavorites: WeddingService[] = [];
const emptyIds = new Set<string>();

type FavoriteState = {
  requestKey: string | null;
  favorites: WeddingService[];
  error: string | null;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Your favorites could not be updated.";
}

export function useCustomerFavorites() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const customerId =
    session?.user.role === "customer" ? session.user.id : null;
  const [favoriteState, setFavoriteState] = useState<FavoriteState>({
    requestKey: null,
    favorites: emptyFavorites,
    error: null,
  });
  const [pendingState, setPendingState] = useState<{
    customerId: string | null;
    ids: Set<string>;
  }>({ customerId: null, ids: emptyIds });
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = customerId ? `${customerId}:${reloadKey}` : null;

  useEffect(() => {
    let active = true;
    if (!customerId) {
      return () => {
        active = false;
      };
    }

    apiRequest<WeddingService[]>("/api/customer/favorites")
      .then((customerFavorites) => {
        if (!active) return;
        setFavoriteState({
          requestKey,
          favorites: customerFavorites,
          error: null,
        });
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setFavoriteState({
          requestKey,
          favorites: emptyFavorites,
          error: getErrorMessage(requestError),
        });
      });

    return () => {
      active = false;
    };
  }, [customerId, reloadKey, requestKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const customerFavorites =
    requestKey && favoriteState.requestKey === requestKey
      ? favoriteState.favorites
      : emptyFavorites;
  const pendingIds =
    pendingState.customerId === customerId ? pendingState.ids : emptyIds;
  const error =
    requestKey && favoriteState.requestKey === requestKey
      ? favoriteState.error
      : null;
  const isLoading =
    isSessionPending ||
    Boolean(customerId && favoriteState.requestKey !== requestKey);
  const favoriteIds = useMemo(
    () => new Set(customerFavorites.map((service) => service.id)),
    [customerFavorites],
  );

  const toggleFavorite = useCallback(
    async (service: WeddingService) => {
      if (isSessionPending || pendingIds.has(service.id)) return;

      if (!customerId) {
        if (!session?.user) {
          router.push(
            `/signin?callbackURL=${encodeURIComponent(pathname || "/")}`,
          );
        } else {
          setFavoriteState((current) => ({
            ...current,
            error: "Favorites are available to customer accounts only.",
          }));
        }
        return;
      }

      if (favoriteState.requestKey !== requestKey) return;
      const wasFavorite = favoriteIds.has(service.id);
      setPendingState((current) => {
        const next = new Set(
          current.customerId === customerId ? current.ids : emptyIds,
        );
        next.add(service.id);
        return { customerId, ids: next };
      });
      setFavoriteState((current) => {
        if (current.requestKey !== requestKey) return current;
        return {
          ...current,
          error: null,
          favorites: wasFavorite
            ? current.favorites.filter(
                (favorite) => favorite.id !== service.id,
              )
            : [...current.favorites, service],
        };
      });

      try {
        await apiRequest<void>(
          `/api/customer/favorites/${encodeURIComponent(service.id)}`,
          { method: wasFavorite ? "DELETE" : "POST" },
        );
      } catch (requestError) {
        setFavoriteState((current) => {
          if (current.requestKey !== requestKey) return current;
          const nextFavorites = new Map(current.favorites.map((favorite) => [
            favorite.id,
            favorite,
          ]));
          if (wasFavorite) {
            nextFavorites.set(service.id, service);
          } else {
            nextFavorites.delete(service.id);
          }
          return {
            ...current,
            favorites: [...nextFavorites.values()],
            error: getErrorMessage(requestError),
          };
        });
      } finally {
        setPendingState((current) => {
          if (current.customerId !== customerId) return current;
          const next = new Set(current.ids);
          next.delete(service.id);
          return { customerId, ids: next };
        });
      }
    },
    [
      customerId,
      favoriteState.requestKey,
      favoriteIds,
      isSessionPending,
      pathname,
      pendingIds,
      requestKey,
      router,
      session?.user,
    ],
  );

  return {
    customerFavorites,
    error,
    favoriteIds,
    isCustomer: Boolean(customerId),
    isLoading,
    pendingIds,
    reload,
    toggleFavorite,
  };
}
