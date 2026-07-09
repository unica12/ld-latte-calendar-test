import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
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

  const selectedNames = employees
    .filter((employee) => selectedIds.includes(employee.id))
    .map((employee) => employee.name)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          />
        }
      >
        <span className="truncate text-left">
          {selectedNames.length > 0 ? selectedNames.join(', ') : 'Выберите участников'}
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
                      'mr-2 size-4',
                      selectedIds.includes(employee.id) ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {employee.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
