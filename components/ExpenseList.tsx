'use client'

import { Trash2, User } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Expense, Participant } from '@/app/page'

interface ExpenseListProps {
  expenses: Expense[]
  participants: Participant[]
  onDelete: (id: string) => void
}

export default function ExpenseList({
  expenses,
  participants,
  onDelete,
}: ExpenseListProps) {
  const getParticipantName = (id: string) => {
    return participants.find((p) => p.id === id)?.name || 'Unknown'
  }

  // Sort expenses by date (newest first)
  const sortedExpenses = [...expenses].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <div className='space-y-2'>
      {sortedExpenses.map((expense) => {
        const payerName = getParticipantName(expense.payer)
        const beneficiaries = Object.entries(expense.beneficiaries)

        return (
          <Card
            key={expense.id}
            className='border border-slate-200 bg-white p-3 shadow-sm hover:shadow transition-shadow'
          >
            <div className='flex items-center justify-between gap-3'>
              {/* Left - Description & Payer */}
              <div className='flex-1 min-w-0'>
                <div className='flex items-baseline gap-2 mb-1'>
                  <p className='font-semibold text-slate-900 truncate'>
                    {expense.description}
                  </p>
                  <span className='text-xs text-slate-500 whitespace-nowrap'>
                    {expense.date}
                  </span>
                </div>
                <div className='flex items-center gap-1.5 text-xs text-slate-600'>
                  <User className='h-3 w-3' />
                  <span>
                    <span className='font-medium text-slate-700'>{payerName}</span> paid
                  </span>
                </div>
              </div>

              {/* Center - Amount */}
              <div className='text-right'>
                <p className='text-xl font-bold text-slate-900'>
                  ₹{expense.amount.toFixed(2)}
                </p>
              </div>

              {/* Right - Delete */}
              <Button
                variant='ghost'
                size='sm'
                onClick={() => onDelete(expense.id)}
                className='h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 flex-shrink-0'
              >
                <Trash2 className='h-4 w-4' />
              </Button>
            </div>

            {/* Beneficiaries - Compact Pills */}
            {beneficiaries.length > 0 && (
              <div className='mt-2.5 pt-2.5 border-t border-slate-100'>
                <div className='flex flex-wrap gap-1.5'>
                  {beneficiaries.map(([beneficiaryId, amount]) => (
                    <div
                      key={beneficiaryId}
                      className='inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs'
                    >
                      <span className='text-slate-700 font-medium'>
                        {getParticipantName(beneficiaryId)}
                      </span>
                      <span className='text-slate-500'>→</span>
                      <span className='text-slate-900 font-semibold'>
                        ₹{amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}