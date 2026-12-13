"use client"
import React, { useState } from 'react'
import WorkspaceHeader from '@/components/custom/workspace/WorkspaceHeader'
import Whiteboard from '@/components/custom/workspace/Whiteboard';
import SmarDoc from '@/components/custom/workspace/SmarDoc';

const Workspace = () => {
    const [activeTab, setActiceTAB] = useState('whiteboard');
  return (
    <div>
      <WorkspaceHeader selectedTab={(value:string)=>setActiceTAB(value)}/>
        {activeTab === 'whiteboard' ? <Whiteboard/> : <SmarDoc/>}
    </div>
  )
}

export default Workspace