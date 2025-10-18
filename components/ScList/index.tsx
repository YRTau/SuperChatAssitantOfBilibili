import { createRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CSSTransition, TransitionGroup } from 'react-transition-group'
import { useMove, useRAF } from './hook'
import type { SCListProps, ScInfo } from './type'
import { eventBus } from '@/utils/event'
import { DEFAULT_SIZE, POSITION_EVENT, PositionEnum, SIZE_EVENT, WS_SC_EVENT, sizeEnum } from '@/constant'
import closeIcon from '~/assets/close.svg'

import './index.less'

function SCList(props: SCListProps) {
  const { scDocument } = props
  const [scList, setScList] = useState<ScInfo[]>([])
  const [size, setSize] = useState<sizeEnum>(DEFAULT_SIZE)
  const [position, setPosition] = useState<PositionEnum>(PositionEnum.BOTTOM_LEFT)
  const scListRef = useRef<HTMLDivElement>(null)
  const positionProps = useMove(scListRef, scDocument, position)
  useRAF(setScList)

  const Listener = useCallback((scInfo: ScInfo) => {
    const existDeleteIdList: unknown = JSON.parse(sessionStorage.getItem('deleteId') ?? 'null')
    if (Array.isArray(existDeleteIdList) && existDeleteIdList.includes(scInfo.id)) {
      console.log(`该id已被删除`)
      return
    }
    setScList(prev => prev.concat({ ...scInfo, nodeRef: createRef(), addedTime: Date.now() }))
  }, [])

  useLayoutEffect(() => {
    void (async () => {
      try {
        const savedSize = await storage.getItem('local:UISize')
        if (savedSize && Object.values(sizeEnum).includes(savedSize as sizeEnum))
          setSize(savedSize as sizeEnum)

        // 获取保存的位置设置
        const savedPosition = await storage.getItem('local:UIPosition')
        if (savedPosition && Object.values(PositionEnum).includes(savedPosition as PositionEnum))
          setPosition(savedPosition as PositionEnum)
      }
      catch (error) {
        console.error('获取UI设置失败:', error)
      }
    })()
  }, [])

  useEffect(() => {
    eventBus.subscribe(WS_SC_EVENT, Listener)
    eventBus.subscribe(SIZE_EVENT, setSize)
    // 订阅位置变更事件
    eventBus.subscribe(POSITION_EVENT, setPosition)

    // 开发环境：监听自定义测试事件
    const handleTestSCEvent = (event: CustomEvent) => {
      const scData = event.detail;
      if (scData && scData.cmd === 'SUPER_CHAT_MESSAGE') {
        const scInfo = {
          id: scData.data.id || Date.now(),
          uname: scData.data.user_info?.uname || '测试用户',
          price: scData.data.price || 100,
          message: scData.data.message || '测试消息',
          background_color: scData.data.background_color || '#EAB400',
          background_bottom_color: scData.data.background_bottom_color || '#EEBE5C',
          time: scData.data.time || 300,
          delay: 0
        };
        Listener(scInfo);
      }
    };

    // 开发环境：检查window对象中的测试数据
    const checkWindowTestData = () => {
      const windowWithTest = window as any;
      if (windowWithTest.__bilibili_fullscreen_sc_test) {
        const testData = windowWithTest.__bilibili_fullscreen_sc_test;
        if (Array.isArray(testData) && testData.length > 0) {
          const newData = testData.shift();
          if (newData && newData.cmd === 'SUPER_CHAT_MESSAGE') {
            const scInfo = {
              id: newData.data.id || Date.now(),
              uname: newData.data.user_info?.uname || '测试用户',
              price: newData.data.price || 100,
              message: newData.data.message || '测试消息',
              background_color: newData.data.background_color || '#EAB400',
              background_bottom_color: newData.data.background_bottom_color || '#EEBE5C',
              time: newData.data.time || 300,
              delay: 0
            };
            Listener(scInfo);
          }
        }
      }
    };

    // 添加事件监听
    window.addEventListener('bilibili:sc:message', handleTestSCEvent as EventListener);
    
    // 定期检查window对象中的测试数据
    const checkInterval = setInterval(checkWindowTestData, 100);

    return () => {
      eventBus.unsubscribe(WS_SC_EVENT, Listener)
      eventBus.unsubscribe(SIZE_EVENT, setSize)
      eventBus.unsubscribe(POSITION_EVENT, setPosition)
      window.removeEventListener('bilibili:sc:message', handleTestSCEvent as EventListener);
      clearInterval(checkInterval);
    }
  }, [Listener, setSize])

  const handleDelete = (e: React.MouseEvent<HTMLImageElement, MouseEvent>, id: number) => {
    e.stopPropagation()
    setScList(prev => prev.filter(item => item.id !== id))
    const existDeleteIdList: unknown = JSON.parse(sessionStorage.getItem('deleteId') ?? 'null')
    sessionStorage.setItem('deleteId', JSON.stringify(Array.isArray(existDeleteIdList) ? existDeleteIdList.concat([id]) : [id]))
  }

  return (
    <div className={`container ${size}`} ref={scListRef}>
      <TransitionGroup
        className="sc-list"
        style={{
          ...positionProps,
        }}
      >
        {scList.map(
          ({
            face,
            face_frame,
            uname,
            name_color,
            price,
            message,
            message_font_color,
            background_bottom_color,
            background_color,
            id,
            nodeRef,
            time,
            delay,
          }) => (
            <CSSTransition classNames="sc" key={id} timeout={500} nodeRef={nodeRef}>
              <div ref={nodeRef as React.RefObject<HTMLDivElement>}>
                <div className="sc">
                  <div
                    className="top-container"
                    style={{
                      backgroundColor: background_color,
                      borderColor: background_bottom_color,
                    }}
                    ref={nodeRef as React.RefObject<HTMLDivElement>}
                  >
                    <div className="avatar-container">
                      <div
                        className="avatar"
                        style={{
                          backgroundImage: `url(${face})`,
                        }}
                      />
                      <div
                        className="avatar frame"
                        style={{
                          backgroundImage: `url(${face_frame})`,
                        }}
                      />
                    </div>
                    <div className="top-right-container">
                      <span className="name" style={{ color: name_color }}>
                        {uname}
                      </span>
                      <span className="price">
                        {price}
                        元
                      </span>
                    </div>
                    <img src={closeIcon} alt="关闭" className="close-btn" onClick={e => handleDelete(e, id)} />
                  </div>
                  <div
                    className="content"
                    style={{
                      color: message_font_color,
                      backgroundColor: background_bottom_color,
                    }}
                  >
                    {message}
                  </div>
                </div>
                <div className="progress-inner">
                  <div
                    className="progress-bg"
                    style={{
                      backgroundColor: background_bottom_color,
                      // 新实现：使用固定的动画持续时间10秒，与useRAF中的固定显示时间保持一致
                      animationDuration: '10s',
                      
                      // 原代码（已注释）：基于SC消息金额的动态动画时间
                      /*
                      animationDuration: `${time}s`,
                      */
                      animationDelay: `-${delay}s`,
                    }}
                  >
                  </div>
                </div>
              </div>
            </CSSTransition>
          ),
        )}
      </TransitionGroup>
    </div>
  )
}

export default SCList
