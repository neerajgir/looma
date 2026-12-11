"use client"
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { Sparkle } from 'lucide-react';
import React from 'react'

const WelcomeBanner = () => {
    const {user} = useUser();
  return (
    <div>
        <div className="p-5 border rounded-2xl bg-linear-to-r from-blue-200 to-purple-200">
            <h2 className="text-2xl font-bold">Welcome Back, {user?.fullName}</h2>
            <p>Bring Your Ideas to Life on Infinite Canvas</p>
            <div className="flex items-center gap-2 mt-5">
                <Button>
                    + Create New Board
                </Button>
                <Button variant="outline">
                    <Sparkle/>
                    AI Helper
                </Button>
            </div>
        </div>
    </div>
  )
}

export default WelcomeBanner