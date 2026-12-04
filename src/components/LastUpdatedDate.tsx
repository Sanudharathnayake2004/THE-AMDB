"use client";

import React, { useEffect, useState } from "react";

export interface DateInfo {
  iso: string;
  display: string;
}

function formatLocalDate(date: Date): DateInfo {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return {
    iso: `${year}-${month}-${day}`,
    display: `${day}/${month}/${year}`,
  };
}

interface LastUpdatedDateProps {
  initialDate?: DateInfo;
}

export default function LastUpdatedDate({ initialDate }: LastUpdatedDateProps) {
  const [dateInfo, setDateInfo] = useState<DateInfo>(
    initialDate ?? { iso: "", display: "" }
  );

  useEffect(() => {
    setDateInfo(formatLocalDate(new Date()));
  }, []);

  if (!dateInfo.display) return null;

  return <time dateTime={dateInfo.iso}>{dateInfo.display}</time>;
}
