'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Participant, Expense } from '@/app/page'

interface ExpenseFormProps {
  participants: Participant[]
  onAdd: (expense: Expense) => void
  onCancel: () => void
}

type SplitType = 'equal' | 'custom'

export default function ExpenseForm({
  participants,
  onAdd,
  onCancel,
}: ExpenseFormProps) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [payer, setPayer] = useState(participants[0]?.id || '')
  const [splitType, setSplitType] = useState<SplitType>('equal')
  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState<string[]>(
    participants.map((p) => p.id)
  )
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({})


  const toggleBeneficiary = (id: string) => {
    setSelectedBeneficiaries((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!description || !amount || !payer || selectedBeneficiaries.length === 0) {
      alert('Please fill in all fields and select at least one beneficiary')
      return
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    const beneficiaries: Record<string, number> = {}

    if (splitType === 'equal') {
      const sharePerPerson = numAmount / selectedBeneficiaries.length
      selectedBeneficiaries.forEach((id) => {
        beneficiaries[id] = parseFloat(sharePerPerson.toFixed(2))
      })
    } else {
      // Custom split
      let totalCustom = 0
      selectedBeneficiaries.forEach((id) => {
        const customAmount = parseFloat(customAmounts[id] || '0')
        beneficiaries[id] = customAmount
        totalCustom += customAmount
      })

      if (Math.abs(totalCustom - numAmount) > 0.01) {
        alert(
          `Custom amounts total ₹${totalCustom.toFixed(2)} but expense is ₹${numAmount.toFixed(2)}`
        )
        return
      }
    }

    const expense: Expense = {
      id: Date.now().toString(),
      description,
      amount: numAmount,
      payer,
      beneficiaries,
      date: new Date().toISOString().split('T')[0],
    }

    onAdd(expense)
  }

  const payerName = participants.find((p) => p.id === payer)?.name
  const totalCustom = Object.values(customAmounts).reduce(
    (sum, val) => sum + (parseFloat(val) || 0),
    0
  )

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <h2 className='text-xl font-semibold text-slate-900 mb-4'>Add New Expense</h2>

      {/* Description */}
      <div>
        <label className='block text-sm font-medium text-slate-700 mb-1'>
          Description
        </label>
        <Input
          placeholder='e.g., Hotel booking'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className='border-slate-200'
        />
      </div>


      {/* Amount */}
      <div>
        <label className='block text-sm font-medium text-slate-700 mb-1'>
          Amount (₹)
        </label>
        <Input
          type='number'
          placeholder='0.00'
          step='0.01'
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className='border-slate-200'
        />
      </div>

      {/* Payer */}
      <div>
        <label className='block text-sm font-medium text-slate-700 mb-2'>
          Who paid?
        </label>
        <select
          value={payer}
          onChange={(e) => setPayer(e.target.value)}
          className='w-full px-3 py-2 border border-slate-200 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
        >
          {participants.map((participant) => (
            <option key={participant.id} value={participant.id}>
              {participant.name}
            </option>
          ))}
        </select>
      </div>

      {/* Split Type */}
      <div>
        <label className='block text-sm font-medium text-slate-700 mb-2'>
          Split Type
        </label>
        <div className='flex gap-4'>
          <label className='flex items-center gap-2 cursor-pointer'>
            <input
              type='radio'
              name='splitType'
              value='equal'
              checked={splitType === 'equal'}
              onChange={(e) => setSplitType(e.target.value as SplitType)}
              className='w-4 h-4'
            />
            <span className='text-sm text-slate-700'>Equal Split</span>
          </label>
          <label className='flex items-center gap-2 cursor-pointer'>
            <input
              type='radio'
              name='splitType'
              value='custom'
              checked={splitType === 'custom'}
              onChange={(e) => setSplitType(e.target.value as SplitType)}
              className='w-4 h-4'
            />
            <span className='text-sm text-slate-700'>Custom Split</span>
          </label>
        </div>
      </div>

      {/* Beneficiaries */}
      <div>
        <label className='block text-sm font-medium text-slate-700 mb-2'>
          Who benefits?
        </label>
        <div className='space-y-2'>
          {participants.map((participant) => (
            <label
              key={participant.id}
              className='flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer'
            >
              <input
                type='checkbox'
                checked={selectedBeneficiaries.includes(participant.id)}
                onChange={() => toggleBeneficiary(participant.id)}
                className='w-4 h-4 text-blue-600 rounded'
              />
              <span className='flex-1 text-sm text-slate-700'>{participant.name}</span>

              {/* Custom amount input if selected and custom split */}
              {splitType === 'custom' && selectedBeneficiaries.includes(participant.id) && (
                <Input
                  type='number'
                  placeholder='0.00'
                  step='0.01'
                  value={customAmounts[participant.id] || ''}
                  onChange={(e) =>
                    setCustomAmounts({
                      ...customAmounts,
                      [participant.id]: e.target.value,
                    })
                  }
                  className='w-24 h-8 text-sm border-slate-200'
                />
              )}
            </label>
          ))}
        </div>

        {splitType === 'custom' && amount && (
          <div className='mt-2 text-xs text-slate-600'>
            <span>Total assigned: ₹{totalCustom.toFixed(2)}</span>
            <span
              className={
                Math.abs(totalCustom - parseFloat(amount)) > 0.01
                  ? 'text-red-600 ml-2'
                  : 'text-green-600 ml-2'
              }
            >
              {Math.abs(totalCustom - parseFloat(amount)) > 0.01
                ? 'Mismatch!'
                : '✓ Matches'}
            </span>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className='flex gap-2 pt-4'>
        <Button
          type='submit'
          className='flex-1 bg-blue-600 hover:bg-blue-700 text-white'
        >
          Add Expense
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onCancel}
          className='flex-1'
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}