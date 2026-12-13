"use client"
import { Button } from '@/components/ui/button';
import { FolderIcon } from 'lucide-react';
import Image from 'next/image';
import React, { useState } from 'react'
import CreateNewBoardDialog from './CreateNewBoardDialog';

const ProjectList = () => {
    const [projecList, setProjectList] = useState([]);
  return (
    <div>
        {projecList.length === 0 ? (
            // empty state
            <div className="flex flex-col items-center p-10 border rounded-xl mt-10 gap-3">
                <Image src="/folder.png" alt="folder" width={62} height={62}/>
                <h2 className="text-2xl font-bold ">No Board Found</h2>
                <p className="text-muted-foreground">Create your first board to start brainstorming, Planning !</p>
                <CreateNewBoardDialog/>
            </div>
        ):<div>
            {/* project list  */}
        </div>}
    </div>
  )
}

export default ProjectList