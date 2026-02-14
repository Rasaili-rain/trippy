'use client'

import { useState, useEffect } from 'react'
import { PlusCircle, Trash2, DollarSign, Users, NotebookTabs, HandCoins } from 'lucide-react'
import TripSetup from '@/components/TripSetup'
import ExpenseForm from '@/components/ExpenseForm'
import ExpenseList from '@/components/ExpenseList'
import Settlement from '@/components/Settlement'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export type Participant = {
  id: string
  name: string
}

export type Expense = {
  id: string
  description: string
  amount: number
  payer: string
  beneficiaries: {
    [participantId: string]: number // amount each person owes
  }
  date: string
}

type Trip = {
  name: string
  participants: Participant[]
}

export default function Page() {
  const [trip, setTrip] = useState<Trip | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showAddExpense, setShowAddExpense] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const savedTrip = localStorage.getItem('trip')
    const savedExpenses = localStorage.getItem('expenses')

    if (savedTrip) setTrip(JSON.parse(savedTrip))
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses))
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (trip) localStorage.setItem('trip', JSON.stringify(trip))
  }, [trip])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  const handleStartTrip = (tripName: string, participants: Participant[]) => {
    setTrip({
      name: tripName,
      participants,
    })
  }

  const handleAddExpense = (expense: Expense) => {
    setExpenses([...expenses, expense])
    setShowAddExpense(false)
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id))
  }

  const handleResetTrip = () => {
    setTrip(null)
    setExpenses([])
    localStorage.removeItem('trip')
    localStorage.removeItem('expenses')
  }

  if (!trip) {
    return <TripSetup onStartTrip={handleStartTrip} />
  }

  return (
    <main className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
      <div className='container mx-auto max-w-4xl px-4 py-8'>
        {/* Header */}
        <div className='mb-8 flex items-center justify-between'>
          <div>
            <h1 className='text-4xl font-bold text-slate-900'>{trip.name}</h1>
            <p className='mt-1 text-slate-600'>
              {trip.participants.length} travelers
            </p>
          </div>
          <Button
            variant='outline'
            onClick={handleResetTrip}
            className='text-slate-600 hover:text-slate-900'
          >
            New Trip
          </Button>
        </div>

        {/* Stats */}
        <div className='mb-8 grid grid-cols-2 gap-4 md:grid-cols-3'>
          <Card className='border-0 bg-white p-4 shadow-sm'>
            <div className='flex items-center gap-2'>
              <Users className='h-5 w-5 text-blue-600' />
              <div>
                <p className='text-sm text-slate-600'>Travelers</p>
                <p className='text-2xl font-bold text-slate-900'>
                  {trip.participants.length}
                </p>
              </div>
            </div>
          </Card>

          <Card className='border-0 bg-white p-4 shadow-sm'>
            <div className='flex items-center gap-2'>
              <HandCoins className='h-5 w-5 text-green-600' />
              <div>
                <p className='text-sm text-slate-600'>Total Spent</p>
                <p className='text-2xl font-bold text-slate-900'>
                  ₹{expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </Card>

          <Card className='border-0 bg-white p-4 shadow-sm col-span-2 md:col-span-1'>
            <div className='flex items-center gap-2'>
              <NotebookTabs className='h-5 w-5 text-orange-600' />
              <div>
                <p className='text-sm text-slate-600'>Expenses</p>
                <p className='text-2xl font-bold text-slate-900'>{expenses.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className='grid gap-8 lg:grid-cols-3'>
          {/* Left Column - Expenses */}
          <div className='lg:col-span-2 space-y-4'>
            {showAddExpense ? (
              <Card className='border-0 bg-white p-6 shadow-sm'>
                <ExpenseForm
                  participants={trip.participants}
                  onAdd={handleAddExpense}
                  onCancel={() => setShowAddExpense(false)}
                />
              </Card>
            ) : (
              <Button
                onClick={() => setShowAddExpense(true)}
                className='w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white'
              >
                <PlusCircle className='h-5 w-5' />
                Add Expense
              </Button>
            )}

            {expenses.length > 0 && (
              <div>
                <h2 className='mb-4 text-lg font-semibold text-slate-900'>
                  Expenses
                </h2>
                <ExpenseList
                  expenses={expenses}
                  participants={trip.participants}
                  onDelete={handleDeleteExpense}
                />
              </div>
            )}
          </div>

          {/* Right Column - Settlement */}
          <div className='lg:col-span-1'>
            <Settlement expenses={expenses} participants={trip.participants} />
          </div>
        </div>
      </div>
    </main>
  )
}