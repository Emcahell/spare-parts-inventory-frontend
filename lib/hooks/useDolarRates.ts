"use client";

import { useState, useEffect } from "react";
import {
  fetchOficialDolarRate,
  fetchBinanceDolarRate,
  type DolarRate,
} from "@/lib/providers/dolarRates";

const REFETCH_INTERVAL = 5 * 60 * 1000; // 5 minutos

export function useOficialDolarRate() {
  const [data, setData] = useState<DolarRate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchOficialDolarRate();
        setData(result);
        setIsError(false);
        setError(null);
      } catch (err) {
        setIsError(true);
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, REFETCH_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  return { data, isLoading, isError, error };
}

export function useBinanceDolarRate() {
  const [data, setData] = useState<DolarRate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await fetchBinanceDolarRate();
        setData(result);
        setIsError(false);
        setError(null);
      } catch (err) {
        setIsError(true);
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, REFETCH_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  return { data, isLoading, isError, error };
}

export function useDolarRates() {
  const oficial = useOficialDolarRate();
  const binance = useBinanceDolarRate();

  return {
    oficial,
    binance,
    isLoading: oficial.isLoading || binance.isLoading,
    isError: oficial.isError || binance.isError,
    error: oficial.error || binance.error,
  };
}
