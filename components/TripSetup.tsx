'use client'

import { useState } from 'react'
import { Plane, UserPlus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import type { Participant } from '@/app/page'

interface TripSetupProps {
  onStartTrip: (tripName: string, participants: Participant[]) => void
}

export default function TripSetup({ onStartTrip }: TripSetupProps) {
  const [tripName, setTripName] = useState('')
  const [participants, setParticipants] = useState<Participant[]>([])
  const [newParticipant, setNewParticipant] = useState('')

  const addParticipant = () => {
    if (newParticipant.trim()) {
      setParticipants([
        ...participants,
        { id: Date.now().toString(), name: newParticipant },
      ])
      setNewParticipant('')
    }
  }

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter((p) => p.id !== id))
  }

  const handleStart = () => {
    if (tripName.trim() && participants.length >= 2) {
      onStartTrip(tripName, participants)
    }
  }

  const isValid = tripName.trim() && participants.length >= 2

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4'>
      <Card className='w-full max-w-md border-0 bg-white shadow-lg'>
        <div className='p-8'>
          {/* Header */}
          <div className='mb-8 text-center'>
            <div className='mb-4 flex justify-center'>
              <div className='rounded-full bg-blue-100 p-4'>
                <Plane className='h-8 w-8 text-blue-600' />
              </div>
            </div>
            <h1 className='text-3xl font-bold text-slate-900'>Trip Splitter</h1>
            <p className='mt-2 text-slate-600'>Split expenses with your travel buddies</p>
          </div>

          {/* Trip Name */}
          <div className='mb-6'>
            <label className='block text-sm font-semibold text-slate-700 mb-2'>
              Trip Name
            </label>
            <Input
              placeholder='e.g., Kalinchowk bike trip'
              value={tripName}
              onChange={(e) => setTripName(e.target.value)}
              className='border-slate-200'
            />
          </div>

          {/* Participants */}
          <div className='mb-6'>
            <label className='block text-sm font-semibold text-slate-700 mb-3'>
              Add Travelers (minimum 2)
            </label>

            {/* Add Participant Input */}
            <div className='flex gap-2 mb-4'>
              <Input
                placeholder='Participant name'
                value={newParticipant}
                onChange={(e) => setNewParticipant(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                className='border-slate-200'
              />
              <Button
                onClick={addParticipant}
                className='gap-2 bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap'
              >
                <UserPlus className='h-4 w-4' />
                Add
              </Button>
            </div>

            {/* Participants List */}
            <div className='space-y-2'>
              {participants.length === 0 ? (
                <p className='text-sm text-slate-500 py-4 text-center'>
                  No travelers added yet
                </p>
              ) : (
                participants.map((participant) => (
                  <div
                    key={participant.id}
                    className='flex items-center justify-between rounded-lg bg-slate-50 p-3 border border-slate-200'
                  >
                    <span className='text-sm font-medium text-slate-700'>
                      {participant.name}
                    </span>
                    <button
                      onClick={() => removeParticipant(participant.id)}
                      className='text-slate-400 hover:text-red-600 transition-colors'
                    >
                      <Trash2 className='h-4 w-4' />
                    </button>
                  </div>
                ))
              )}
            </div>

            {participants.length > 0 && (
              <p className='mt-2 text-xs text-slate-500'>
                {participants.length} traveler{participants.length !== 1 ? 's' : ''} added
              </p>
            )}
          </div>

          {/* Start Button */}
          <Button
            onClick={handleStart}
            disabled={!isValid}
            className='w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed h-10 font-semibold'
          >
            <Plane className='h-5 w-5' />
            Start Trip
          </Button>
        </div>
      </Card>
    </div>
  )
}
