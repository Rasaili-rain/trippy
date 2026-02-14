'use client'

import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { Expense, Participant } from '@/app/page'

interface SettlementProps {
  expenses: Expense[]
  participants: Participant[]
}

interface Balance {
  participantId: string
  amount: number // positive = owes, negative = owed
}

interface Settlement {
  from: string
  to: string
  amount: number
}

export default function Settlement({ expenses, participants }: SettlementProps) {
  // Calculate balances
  const balances: Record<string, number> = {}

  participants.forEach((p) => {
    balances[p.id] = 0
  })

  expenses.forEach((expense) => {
    // Payer gets the total amount
    balances[expense.payer] += expense.amount

    // Beneficiaries owe the amounts
    Object.entries(expense.beneficiaries).forEach(([beneficiaryId, amount]) => {
      balances[beneficiaryId] -= amount
    })
  })

  // Calculate settlements
  const settlements = calculateSettlements(balances, participants)

  const getParticipantName = (id: string) => {
    return participants.find((p) => p.id === id)?.name || 'Unknown'
  }

  if (expenses.length === 0) {
    return (
      <Card className='border-0 bg-white p-6 shadow-sm h-full'>
        <h3 className='font-semibold text-slate-900 mb-4'>Settlement</h3>
        <div className='text-center py-8'>
          <p className='text-slate-500 text-sm'>
            Add expenses to see settlement details
          </p>
        </div>
      </Card>
    )
  }

  return (
    <Card className='border-0 bg-white p-6 shadow-sm sticky top-8'>
      <h3 className='font-semibold text-slate-900 mb-4'>Settlement</h3>

      {settlements.length === 0 ? (
        <div className='text-center py-6'>
          <CheckCircle2 className='h-8 w-8 text-green-600 mx-auto mb-2' />
          <p className='text-sm text-green-600 font-medium'>All settled!</p>
        </div>
      ) : (
        <div className='space-y-3'>
          {settlements.map((settlement, index) => (
            <div
              key={index}
              className='rounded-lg bg-gradient-to-r from-slate-50 to-slate-100 p-3 border border-slate-200'
            >
              <div className='flex items-center gap-2 text-sm'>
                <span className='font-semibold text-slate-900 truncate'>
                  {getParticipantName(settlement.from)}
                </span>
                <ArrowRight className='h-4 w-4 text-slate-400 flex-shrink-0' />
                <span className='font-semibold text-slate-900 truncate'>
                  {getParticipantName(settlement.to)}
                </span>
              </div>
              <p className='mt-2 text-lg font-bold text-blue-600'>
                ₹{settlement.amount.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      <div className='mt-6 border-t border-slate-200 pt-4'>
        <h4 className='text-xs font-semibold text-slate-700 mb-3'>
          Individual Balances
        </h4>
        <div className='space-y-2'>
          {participants.map((participant) => {
            const balance = balances[participant.id]
            const isPositive = balance > 0.01

            return (
              <div key={participant.id} className='flex items-center justify-between text-xs'>
                <span className='text-slate-700'>{participant.name}</span>
                <span
                  className={`font-semibold ${isPositive ? 'text-green-600' : balance < -0.01 ? 'text-red-600' : 'text-slate-500'
                    }`}
                >
                  {isPositive ? '+' : ''}₹{balance.toFixed(2)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

function calculateSettlements(
  balances: Record<string, number>,
  participants: Participant[]
): Settlement[] {
  const settlements: Settlement[] = []
  const workingBalances = { ...balances }

  // Get debtors and creditors
  const debtors: [string, number][] = []
  const creditors: [string, number][] = []

  Object.entries(workingBalances).forEach(([id, amount]) => {
    if (amount > 0.01) creditors.push([id, amount])
    if (amount < -0.01) debtors.push([id, -amount])
  })

  // Match debtors with creditors
  while (debtors.length > 0 && creditors.length > 0) {
    const [debtorId, debtAmount] = debtors[0]
    const [creditorId, creditAmount] = creditors[0]

    const settleAmount = Math.min(debtAmount, creditAmount)

    settlements.push({
      from: debtorId,
      to: creditorId,
      amount: parseFloat(settleAmount.toFixed(2)),
    })

    debtors[0][1] -= settleAmount
    creditors[0][1] -= settleAmount

    if (debtors[0][1] < 0.01) debtors.shift()
    if (creditors[0][1] < 0.01) creditors.shift()
  }

  return settlements
}