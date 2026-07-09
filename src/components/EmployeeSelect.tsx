import { useState } from 'react'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import type { Employee } from '@/types'

interface EmployeeSelectProps {
  employees: Employee[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export function EmployeeSelect({ employees, selectedIds, onChange }: EmployeeSelectProps) {
  const [open, setOpen] = useState(false)

  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((existingId) => existingId !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const selected = employees.filter((employee) => selectedIds.includes(employee.id))

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full min-w-0 justify-between font-normal"
            />
          }
        >
          <span className="min-w-0 truncate text-left">
            {selected.length > 0 ? `Выбрано: ${selected.length}` : 'Выберите участников'}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
          <Command>
            <CommandInput placeholder="Найти сотрудника..." />
            <CommandList>
              <CommandEmpty>Никого не нашлось</CommandEmpty>
              <CommandGroup>
                {employees.map((employee) => (
                  <CommandItem
                    key={employee.id}
                    value={employee.name}
                    onSelect={() => toggle(employee.id)}
                  >
                    <Check
                      className={cn(
                        'mr-2 size-4 shrink-0',
                        selectedIds.includes(employee.id) ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <span className="min-w-0 truncate">{employee.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((employee) => (
            <span
              key={employee.id}
              className="inline-flex max-w-[200px] items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs text-foreground"
            >
              <span className="truncate">{employee.name}</span>
              <button
                type="button"
                onClick={() => toggle(employee.id)}
                className="shrink-0 text-muted-foreground hover:text-foreground"
                aria-label={`Убрать ${employee.name}`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
