"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function CollectionSort() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const currentSort = searchParams.get("sort") || "featured"

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "featured") {
      params.delete("sort")
    } else {
      params.set("sort", value)
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="flex items-center gap-4">
      <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-charcoal/40">Sort By</span>
      <Select value={currentSort} onValueChange={handleSortChange}>
        <SelectTrigger className="w-[180px] h-auto border-none border-b border-charcoal/20 rounded-none bg-transparent p-0 pb-1 text-[13px] font-sans text-charcoal shadow-none focus-visible:ring-0 focus:border-gold transition-colors hover:bg-transparent">
          <SelectValue placeholder="Featured" />
        </SelectTrigger>
        <SelectContent align="end" className="bg-white border-border/50">
          <SelectItem value="featured" className="text-[13px] font-sans">Featured</SelectItem>
          <SelectItem value="price-low" className="text-[13px] font-sans">Price: Low to High</SelectItem>
          <SelectItem value="price-high" className="text-[13px] font-sans">Price: High to Low</SelectItem>
          <SelectItem value="newest" className="text-[13px] font-sans">Newest First</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
