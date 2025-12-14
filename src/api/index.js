import request from './require'

// 获取详情
export function getStockDetail(code) {
  return request({
    url: `https://api.zhituapi.com/hs/history/000776.sz/d/n?token=336B5DCC-BE56-4F2F-9FFE-BC4D1AAF3484&st=20251201&et=20251212`,
    method: 'get',
  })
}
