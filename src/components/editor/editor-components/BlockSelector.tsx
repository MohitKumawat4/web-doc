"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BlockSelector {
  value: string;
  onValueChange: (value: string) => void;
}

export function BlockSelector({ value, onValueChange }: BlockSelector) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline">{value}</Button>} />
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Paragraph</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => onValueChange("Paragraph")}>
            Paragraph
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel>Headings</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => onValueChange("Heading 1")}>
            Heading 1
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => onValueChange("Heading 2")}>
            Heading 2
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => onValueChange("Heading 3")}>
            Heading 3
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel>Quote</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => onValueChange("quote")}>
            Quote
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuLabel>Code</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => onValueChange("Code Block")}>
            Code Block
          </DropdownMenuItem>

        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
