import React, { useState } from 'react';
import { 
  Search, RefreshCw, Plus, Settings, Upload, FileText, ChevronDown, 
  Sparkles, AlertTriangle, CheckCircle2, X, Clock, MessageSquare, 
  ArrowRight, Activity, TrendingDown, AlertCircle, Users, ShieldAlert, 
  ShieldCheck, BarChart2, CheckSquare, Square, ListChecks, Calendar,
  Truck, SearchCode, Wrench, RotateCcw, Send, ClipboardList
} from 'lucide-react';

// 模拟采购单数据
const initialOrders = [
  {
    id: "1312715",
    spu: "CD20251110659127MD",
    type: "定制时装",
    supplier: "FOB时装-聚龙",
    qty: 200,
    originalEta: "2023-11-20",
    productionStatus: "待确认",
    fabricStatus: "未确认",
    deliveryData: { onTime: "0.00%", passRate: "0.00%" },
    aiAnalysis: {
      hasRisk: true,
      suggestedEta: "2023-11-28",
      delayDays: 8,
      confidence: "92%",
      reasons: [
        { type: 'supplier', text: "该供应商近期准交率极低 (0.00%)，历史同类订单平均延期 5 天。" },
        { type: 'progress', text: "生产进度异常：面料状态停留在'未确认'，已超正常流转时效 3 天。" }
      ]
    }
  },
  {
    id: "1312716",
    spu: "CD20251110659128MD",
    type: "定制时装",
    supplier: "FOB时装-聚龙",
    qty: 150,
    originalEta: "2023-11-21",
    productionStatus: "待确认",
    fabricStatus: "未确认",
    deliveryData: { onTime: "0.00%", passRate: "0.00%" },
    aiAnalysis: {
      hasRisk: true,
      suggestedEta: "2023-11-29",
      delayDays: 8,
      confidence: "90%",
      reasons: [
        { type: 'supplier', text: "该供应商近期准交率极低 (0.00%)" }
      ]
    }
  },
  {
    id: "1312712",
    spu: "CD20250305601460TE",
    type: "大码时装",
    supplier: "FOB时装-言述",
    qty: 80,
    originalEta: "2023-11-15",
    productionStatus: "生产中",
    fabricStatus: "已确认",
    deliveryData: { onTime: "85.00%", passRate: "92.00%" },
    aiAnalysis: {
      hasRisk: false,
      suggestedEta: null,
      delayDays: 0,
      confidence: "98%",
      reasons: []
    }
  }
];

// 模拟供应商 AI 每日复盘数据
const dailyReportData: Record<string, any> = {
  "FOB时装-聚龙": {
    date: "2023-11-18",
    score: 65,
    summary: "今日需重点关注 ETA 延期风险及返修积压问题。建议立即与工厂负责人对齐面料进度，并协助处理物流异常。",
    sections: [
      {
        id: 'eta',
        title: '预计到货时间 (ETA) 预警',
        icon: <Clock className="w-4 h-4 text-orange-500" />,
        color: 'bg-orange-50 border-orange-100',
        desc: '未来两天到货订单排查，需拉长 ETA 或防遗漏',
        items: [
          { orderId: '1312715', issue: '面料未确认，无法按期交货', aiAction: '建议拉长 ETA 至 11-28，已标红预警' },
          { orderId: '1312716', issue: '历史遗漏更新 ETA', aiAction: '系统原 ETA 为昨日，建议立即更新为 11-29' }
        ]
      },
      {
        id: 'receipt',
        title: '超时收货',
        icon: <Truck className="w-4 h-4 text-blue-500" />,
        color: 'bg-blue-50 border-blue-100',
        desc: '核实工厂未发货、仓库未收货或物流异常',
        items: [
          { orderId: '1312600', issue: '物流显示已签收，仓库超 24H 未入库', aiAction: '已自动生成内部工单催促仓库收货组' },
          { orderId: '1312605', issue: '工厂系统点发货，但无物流轨迹', aiAction: '需联系工厂核实是否虚假发货或漏发' }
        ]
      },
      {
        id: 'qc',
        title: '超时质检 / 超时点数',
        icon: <SearchCode className="w-4 h-4 text-purple-500" />,
        color: 'bg-purple-50 border-purple-100',
        desc: '找仓库核实原因并加急处理',
        items: [
          { orderId: '1312550', issue: '已收货 48H 未质检', aiAction: '分析原因：大促爆仓。已将此单标记为【特急】推给质检组' }
        ]
      },
      {
        id: 'rework',
        title: '返修逾期',
        icon: <Wrench className="w-4 h-4 text-amber-600" />,
        color: 'bg-amber-50 border-amber-100',
        desc: '核实返修进度，修改 ETA 及协助返修到仓',
        items: [
          { orderId: '1312400', issue: '返修出库已超 5 天未回仓', aiAction: '需联系工厂核实进度，建议将 ETA 延后 3 天' }
        ]
      },
      {
        id: 'returns',
        title: '昨日退供复盘',
        icon: <RotateCcw className="w-4 h-4 text-red-500" />,
        color: 'bg-red-50 border-red-100',
        desc: '了解退供原因，给供应商做复盘及协助',
        items: [
          { orderId: '1312300', issue: '昨日退供 150 件 (原因：大货首抽线头过多)', aiAction: '建议今日与工厂品控负责人进行电话复盘，明确剪线头标准' }
        ]
      }
    ]
  }
};

// 模拟内部协同工单数据
const internalWorkOrderData = {
  title: "异常协同处理工单 - FOB时装-聚龙",
  date: "2023-11-18",
  tasks: [
    {
      department: "收货组",
      icon: <Truck className="w-4 h-4 text-blue-500" />,
      color: "bg-blue-50 border-blue-100",
      items: [
        { po: "1312600", asn: "ASN-20231118-01", issue: "物流显示已签收，超 24H 未入库", action: "请加急寻找实物并完成系统入库" }
      ]
    },
    {
      department: "质检组",
      icon: <SearchCode className="w-4 h-4 text-purple-500" />,
      color: "bg-purple-50 border-purple-100",
      items: [
        { po: "1312550", asn: "ASN-20231116-05", issue: "已收货 48H 未质检", action: "大促爆仓特急单，请优先安排质检" }
      ]
    },
    {
      department: "包装/上架组",
      icon: <CheckSquare className="w-4 h-4 text-emerald-500" />,
      color: "bg-emerald-50 border-emerald-100",
      items: [
        { po: "1312500", asn: "ASN-20231115-02", issue: "质检合格已超 24H 未上架", action: "请尽快完成包装上架，释放库存" }
      ]
    }
  ]
};

// 模拟外部供应商对齐话术数据
const supplierMessageData = {
  supplier: "FOB时装-聚龙",
  date: "2023-11-18",
  content: `【CIDER 每日异常复盘与改进建议】
供应商：FOB时装-聚龙
日期：2023-11-18

您好，以下是今日贵司在途订单的异常排查情况，请协助核实并改进：

1. 预计到货时间 (ETA) 预警
- PO: 1312715 (面料未确认，无法按期交货)
  👉 建议动作：请立即核实面料进度，系统 ETA 已建议延后至 11-28。
- PO: 1312716 (历史遗漏更新 ETA)
  👉 建议动作：请更新系统 ETA，避免逾期考核。

2. 超时发货/物流异常
- PO: 1312605 (工厂系统点发货，但无物流轨迹)
  👉 建议动作：请核实是否漏发或虚假发货，提供真实物流单号。

3. 返修逾期
- PO: 1312400 (返修出库已超 5 天未回仓)
  👉 建议动作：请加急处理返修件，并反馈预计到仓时间。

4. 昨日退供复盘
- PO: 1312300 (昨日退供 150 件，原因：大货首抽线头过多)
  👉 注意事项：请贵司品控负责人加强出厂前剪线头质检标准，避免二次退供。

请贵司在今日 18:00 前反馈处理进度，感谢配合！`
};

export default function ProcurementAgentUI() {
  const [orders, setOrders] = useState(initialOrders);
  
  // 状态管理
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());
  const [isScanning, setIsScanning] = useState(false);
  
  // 弹窗控制
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showBatchConfig, setShowBatchConfig] = useState(false); // 控制批量配置弹窗
  const [batchActionType, setBatchActionType] = useState<'eta' | 'report' | null>(null); // 'eta' 或 'report'
  const [batchInput, setBatchInput] = useState(''); // 输入的采购单号
  const [selectedSuppliers, setSelectedSuppliers] = useState<Set<string>>(new Set()); // 选中的供应商
  
  const [batchSuppliers, setBatchSuppliers] = useState<string[]>([]); // 确认执行批量操作的供应商列表
  const [reportSuppliers, setReportSuppliers] = useState<string[]>([]); // 确认生成报告的供应商列表
  
  const [showInternalWorkOrder, setShowInternalWorkOrder] = useState(false);
  const [showSupplierMessage, setShowSupplierMessage] = useState(false);
  
  // 供应商批量弹窗内的选中状态
  const [modalSelectedIds, setModalSelectedIds] = useState<Set<string>>(new Set());
  const [isModalScanning, setIsModalScanning] = useState(false);

  // 获取所有不重复的供应商
  const allSuppliers = Array.from(new Set(orders.map(o => o.supplier)));

  // 扫描逻辑
  const runScan = (idsToScan: string[]) => {
    setIsScanning(true);
    setTimeout(() => {
      setScannedIds(prev => {
        const next = new Set(prev);
        idsToScan.forEach(id => next.add(id));
        return next;
      });
      setIsScanning(false);
      setSelectedIds(new Set());
    }, 1200);
  };

  const runModalScan = (idsToScan: string[]) => {
    setIsModalScanning(true);
    setTimeout(() => {
      setScannedIds(prev => {
        const next = new Set(prev);
        idsToScan.forEach(id => next.add(id));
        return next;
      });
      setIsModalScanning(false);
      const riskIds = idsToScan.filter(id => {
        const order = orders.find(o => o.id === id);
        return order?.aiAnalysis.hasRisk;
      });
      setModalSelectedIds(new Set(riskIds));
    }, 1500);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(orders.map(o => o.id)));
    else setSelectedIds(new Set());
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAcceptEta = (orderId: string, newEta: string) => {
    setOrders(orders.map(o => 
      o.id === orderId ? { ...o, originalEta: newEta, aiAnalysis: { ...o.aiAnalysis, hasRisk: false } } : o
    ));
    setSelectedOrder(null);
  };

  const handleBatchAccept = () => {
    setOrders(orders.map(o => {
      if (modalSelectedIds.has(o.id) && o.aiAnalysis.hasRisk) {
        return { ...o, originalEta: o.aiAnalysis.suggestedEta, aiAnalysis: { ...o.aiAnalysis, hasRisk: false } };
      }
      return o;
    }));
    setModalSelectedIds(new Set());
  };

  const handleBatchReject = () => {
    setOrders(orders.map(o => {
      if (modalSelectedIds.has(o.id) && o.aiAnalysis.hasRisk) {
        return { ...o, aiAnalysis: { ...o.aiAnalysis, hasRisk: false } };
      }
      return o;
    }));
    setModalSelectedIds(new Set());
  };

  // 处理批量配置确认
  const handleConfirmBatchConfig = () => {
    let targetSuppliers = new Set<string>();
    
    // 1. 如果输入了采购单号，解析出对应的供应商
    if (batchInput.trim()) {
      const inputIds = batchInput.split(/[\s,，\n]+/).filter(Boolean);
      orders.forEach(o => {
        if (inputIds.includes(o.id)) {
          targetSuppliers.add(o.supplier);
        }
      });
    }
    
    // 2. 加上勾选的供应商
    selectedSuppliers.forEach(s => targetSuppliers.add(s));
    
    const supplierList = Array.from(targetSuppliers);
    
    if (supplierList.length === 0) {
      alert("请至少输入一个有效的采购单号或选择一个供应商");
      return;
    }

    if (batchActionType === 'eta') {
      setBatchSuppliers(supplierList);
    } else if (batchActionType === 'report') {
      setReportSuppliers(supplierList);
    }
    
    setShowBatchConfig(false);
    setBatchInput('');
    setSelectedSuppliers(new Set());
  };

  // 批量 ETA 校准的订单过滤
  const batchEtaOrders = orders.filter(o => batchSuppliers.includes(o.supplier));
  const unscannedBatchEtaOrders = batchEtaOrders.filter(o => !scannedIds.has(o.id));
  
  // 按供应商分组的 ETA 订单
  const groupedBatchEtaOrders = batchSuppliers.map(supplier => ({
    supplier,
    orders: batchEtaOrders.filter(o => o.supplier === supplier)
  })).filter(g => g.orders.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-sm">
      {/* 顶部导航 */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="font-bold text-lg tracking-wider">CIDER</div>
          <div className="flex space-x-1">
            <span className="px-3 py-1 bg-gray-100 rounded text-gray-600 cursor-pointer">首页</span>
            <span className="px-3 py-1 bg-emerald-500 text-white rounded flex items-center cursor-pointer">
              采购单列表 <X className="w-3 h-3 ml-2" />
            </span>
          </div>
        </div>
      </div>

      {/* 操作区 */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <div className="flex space-x-3 items-center">
            <button className="px-3 py-1.5 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center">
              <RefreshCw className="w-4 h-4 mr-1" /> 刷新
            </button>
            <button className="px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center">
              新增采购单
            </button>
            
            <div className="h-4 w-px bg-gray-300 mx-1"></div>
            
            {/* AI 核心入口 */}
            {selectedIds.size > 0 ? (
              <button 
                onClick={() => runScan(Array.from(selectedIds))}
                disabled={isScanning}
                className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded hover:shadow-md flex items-center transition-all animate-in fade-in"
              >
                {isScanning ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                AI 批量诊断 ({selectedIds.size})
              </button>
            ) : (
              <div className="flex space-x-2">
                <button 
                  onClick={() => runScan(orders.map(o => o.id))}
                  disabled={isScanning}
                  className="px-4 py-1.5 border border-purple-200 bg-purple-50 text-purple-700 rounded hover:bg-purple-100 flex items-center transition-all"
                >
                  {isScanning ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  扫描当前列表
                </button>
                <button 
                  onClick={() => {
                    setBatchActionType('eta');
                    setShowBatchConfig(true);
                  }}
                  className="px-4 py-1.5 border border-indigo-200 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100 flex items-center transition-all"
                >
                  <ListChecks className="w-4 h-4 mr-2" />
                  ETA 批量校准
                </button>
                <button 
                  onClick={() => {
                    setBatchActionType('report');
                    setShowBatchConfig(true);
                  }}
                  className="px-4 py-1.5 border border-orange-200 bg-orange-50 text-orange-700 rounded hover:bg-orange-100 flex items-center transition-all"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  生成每日复盘报告
                </button>
              </div>
            )}
          </div>
          <div className="relative">
            <input 
              type="text" 
              placeholder="唯一码: 请扫描/输入" 
              className="pl-8 pr-4 py-1.5 border border-gray-300 rounded w-64 focus:outline-none focus:border-blue-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-2" />
          </div>
        </div>

        {/* 状态 Tab */}
        <div className="flex space-x-6 text-gray-500 border-b border-gray-100 pb-2">
          <span className="text-blue-600 font-medium border-b-2 border-blue-600 pb-2 -mb-[9px] cursor-pointer">待确定 (208)</span>
          <span className="cursor-pointer hover:text-gray-800">在途中</span>
          <span className="cursor-pointer hover:text-gray-800">已完成</span>
          <span className="cursor-pointer hover:text-gray-800">全部</span>
        </div>
      </div>

      {/* 表格区 */}
      <div className="flex-1 p-4 overflow-auto">
        <div className="bg-white rounded border border-gray-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                <th className="p-3 w-10 text-center">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.size === orders.length && orders.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                </th>
                <th className="p-3 w-28">操作</th>
                <th className="p-3 w-64">基本信息</th>
                <th className="p-3 w-32">交付数据</th>
                <th className="p-3 w-32">生产阶段</th>
                <th className="p-3 w-48 bg-purple-50/50">预计到货 (ETA)</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isScanned = scannedIds.has(order.id);
                const isSelected = selectedIds.has(order.id);
                
                return (
                  <tr key={order.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${isSelected ? 'bg-purple-50/30' : ''}`}>
                    <td className="p-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => toggleSelection(order.id)}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                    </td>
                    <td className="p-3 text-blue-500 space-y-1.5">
                      <div className="cursor-pointer hover:underline">详情</div>
                      <div className="cursor-pointer hover:underline text-orange-500">编辑</div>
                      {!isScanned ? (
                        <div 
                          onClick={() => runScan([order.id])}
                          className="cursor-pointer hover:underline text-purple-600 flex items-center font-medium"
                        >
                          <Sparkles className="w-3 h-3 mr-1" /> AI 诊断
                        </div>
                      ) : (
                        <div className="text-gray-400 flex items-center text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> 已诊断
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-20 bg-gray-200 rounded flex-shrink-0 bg-cover bg-center" style={{backgroundImage: 'url("https://picsum.photos/seed/dress/100/150")'}}></div>
                        <div className="space-y-1 text-xs text-gray-600">
                          <div>采购单号: <span className="text-blue-600">{order.id}</span></div>
                          <div>SPU: {order.spu}</div>
                          <div>类型: {order.type}</div>
                          <div className="flex items-center">
                            供应商: 
                            <span 
                              onClick={() => setReportSuppliers([order.supplier])}
                              className="text-blue-600 ml-1 cursor-pointer hover:underline flex items-center group"
                              title="点击查看每日复盘报告"
                            >
                              {order.supplier}
                              <Calendar className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-orange-500" />
                            </span>
                          </div>
                          <div className="text-gray-900 font-medium mt-1">采购数: {order.qty}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-xs text-gray-600 space-y-1">
                      <div>准交率: <span className={order.deliveryData.onTime === '0.00%' ? 'text-red-500' : ''}>{order.deliveryData.onTime}</span></div>
                      <div>合格率: {order.deliveryData.passRate}</div>
                    </td>
                    <td className="p-3 text-xs text-gray-600 space-y-1">
                      <div>采购: <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">{order.productionStatus}</span></div>
                      <div>面料: <span className={order.fabricStatus === '未确认' ? 'text-red-500' : ''}>{order.fabricStatus}</span></div>
                    </td>
                    
                    {/* ETA 展示区 */}
                    <td className="p-3">
                      <div className="flex flex-col space-y-2">
                        <div className="flex items-center text-gray-700">
                          <Clock className="w-4 h-4 mr-1.5 text-gray-400" />
                          <span className={isScanned && order.aiAnalysis.hasRisk ? "line-through text-gray-400" : "font-medium"}>
                            {order.originalEta}
                          </span>
                        </div>
                        
                        {isScanned && order.aiAnalysis.hasRisk && (
                          <div 
                            onClick={() => setSelectedOrder(order)}
                            className="flex items-center p-2 bg-red-50 border border-red-100 rounded cursor-pointer hover:bg-red-100 transition-colors group animate-in slide-in-from-left-2"
                          >
                            <AlertTriangle className="w-4 h-4 text-red-500 mr-1.5 flex-shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-xs text-red-600 font-medium">AI 预测延期 {order.aiAnalysis.delayDays} 天</span>
                              <span className="text-sm text-red-700 font-bold flex items-center">
                                {order.aiAnalysis.suggestedEta}
                                <ArrowRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {isScanned && !order.aiAnalysis.hasRisk && (
                          <div className="flex items-center text-xs text-emerald-600 mt-1 animate-in fade-in">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> AI 评估正常
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. 单据级：AI 分析详情抽屉 */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/20 z-50 flex justify-end">
          <div className="w-[450px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center text-purple-800 font-bold text-lg">
                <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
                单据异常诊断
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-gray-500">采购单号</span>
                  <span className="font-medium text-gray-900">{selectedOrder.id}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-gray-500">供应商</span>
                  <span 
                    onClick={() => {
                      setReportSuppliers([selectedOrder.supplier]);
                      setSelectedOrder(null);
                    }}
                    className="font-medium text-blue-600 cursor-pointer hover:underline flex items-center"
                  >
                    {selectedOrder.supplier} <ArrowRight className="w-3 h-3 ml-1" />
                  </span>
                </div>
              </div>

              <div className="bg-red-50 rounded-lg p-5 border border-red-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-red-100 text-red-600 text-xs px-2 py-1 rounded-bl-lg font-medium">
                  置信度 {selectedOrder.aiAnalysis.confidence}
                </div>
                <h3 className="text-red-800 font-bold mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2" />
                  存在高延期风险
                </h3>
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="text-gray-500 text-xs mb-1">系统原 ETA</div>
                    <div className="text-gray-400 line-through text-lg">{selectedOrder.originalEta}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-red-300" />
                  <div className="text-center">
                    <div className="text-red-600 text-xs mb-1 font-medium">AI 校准 ETA</div>
                    <div className="text-red-600 font-bold text-xl">{selectedOrder.aiAnalysis.suggestedEta}</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-gray-800 font-bold mb-3 flex items-center">
                  <Activity className="w-4 h-4 mr-2 text-gray-500" />
                  风险归因分析
                </h4>
                <div className="space-y-3">
                  {selectedOrder.aiAnalysis.reasons.map((reason: any, idx: number) => (
                    <div key={idx} className="flex items-start p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                      <div className="mt-0.5 mr-3">
                        {reason.type === 'supplier' && <TrendingDown className="w-4 h-4 text-orange-500" />}
                        {reason.type === 'progress' && <Clock className="w-4 h-4 text-blue-500" />}
                        {reason.type === 'style' && <FileText className="w-4 h-4 text-purple-500" />}
                      </div>
                      <p className="text-gray-700 leading-relaxed text-sm">{reason.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-gray-100 bg-gray-50 space-y-3">
              <button 
                onClick={() => handleAcceptEta(selectedOrder.id, selectedOrder.aiAnalysis.suggestedEta)}
                className="w-full py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-sm flex justify-center items-center"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                采纳 AI 建议，更新 ETA
              </button>
              <div className="flex space-x-3">
                <button className="flex-1 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex justify-center items-center">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  生成催单话术
                </button>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  忽略风险
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1.5 批量操作配置弹窗 (输入PO / 选择供应商) */}
      {showBatchConfig && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div className="flex items-center text-gray-800 font-bold text-lg">
                {batchActionType === 'eta' ? <ListChecks className="w-5 h-5 mr-2 text-indigo-600" /> : <Calendar className="w-5 h-5 mr-2 text-orange-600" />}
                {batchActionType === 'eta' ? 'ETA 批量校准配置' : '生成每日复盘报告配置'}
              </div>
              <button onClick={() => setShowBatchConfig(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  方式一：输入采购单号 (多个单号用逗号、空格或换行隔开)
                </label>
                <textarea 
                  value={batchInput}
                  onChange={(e) => setBatchInput(e.target.value)}
                  placeholder="例如: 1312715, 1312716"
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-2">系统会自动识别这些单号所属的供应商，并按供应商进行分组处理。</p>
              </div>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">或者</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  方式二：直接选择供应商
                </label>
                <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1">
                  {allSuppliers.map(supplier => (
                    <label key={supplier} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input 
                        type="checkbox" 
                        checked={selectedSuppliers.has(supplier)}
                        onChange={(e) => {
                          const next = new Set(selectedSuppliers);
                          if (e.target.checked) next.add(supplier);
                          else next.delete(supplier);
                          setSelectedSuppliers(next);
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3"
                      />
                      <span className="text-gray-700">{supplier}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
              <button 
                onClick={() => setShowBatchConfig(false)}
                className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={handleConfirmBatchConfig}
                className={`px-5 py-2 text-white rounded-lg transition-colors flex items-center shadow-sm ${
                  batchActionType === 'eta' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-orange-500 hover:bg-orange-600'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                确认并继续
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 供应商级：批量 ETA 校准 Modal */}
      {batchSuppliers.length > 0 && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50 flex-shrink-0">
              <div className="flex items-center text-indigo-900 font-bold text-lg">
                <ListChecks className="w-5 h-5 mr-2 text-indigo-600" />
                ETA 批量校准 ({batchSuppliers.length} 个供应商)
              </div>
              <button onClick={() => setBatchSuppliers([])} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-gray-800 font-bold text-base">待处理订单 ({batchEtaOrders.length})</h3>
                  <p className="text-gray-500 text-xs mt-1">集中扫描并处理选中供应商名下的所有订单交期风险</p>
                </div>
                
                {unscannedBatchEtaOrders.length > 0 && (
                  <button 
                    onClick={() => runModalScan(batchEtaOrders.map(o => o.id))}
                    disabled={isModalScanning}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center transition-all shadow-sm"
                  >
                    {isModalScanning ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    一键扫描所有待处理订单
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {groupedBatchEtaOrders.map((group) => (
                  <div key={group.supplier} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 font-medium text-gray-700 flex items-center">
                      <Users className="w-4 h-4 mr-2 text-gray-500" />
                      {group.supplier} <span className="ml-2 text-xs text-gray-500 font-normal">({group.orders.length} 单)</span>
                    </div>
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-gray-600 border-b border-gray-200 text-xs">
                          <th className="p-3 w-10 text-center">
                            <input 
                              type="checkbox" 
                              checked={
                                group.orders.filter(o => scannedIds.has(o.id) && o.aiAnalysis.hasRisk).length > 0 && 
                                group.orders.filter(o => scannedIds.has(o.id) && o.aiAnalysis.hasRisk).every(o => modalSelectedIds.has(o.id))
                              }
                              onChange={(e) => {
                                setModalSelectedIds(prev => {
                                  const next = new Set(prev);
                                  const riskIds = group.orders.filter(o => scannedIds.has(o.id) && o.aiAnalysis.hasRisk).map(o => o.id);
                                  if (e.target.checked) {
                                    riskIds.forEach(id => next.add(id));
                                  } else {
                                    riskIds.forEach(id => next.delete(id));
                                  }
                                  return next;
                                });
                              }}
                              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                            />
                          </th>
                          <th className="p-3 w-40">采购单号 / SPU</th>
                          <th className="p-3 w-32">原 ETA</th>
                          <th className="p-3 w-48 bg-purple-50/30">AI 预测 ETA</th>
                          <th className="p-3">核心风险归因</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.orders.map(order => {
                          const isScanned = scannedIds.has(order.id);
                          const hasRisk = isScanned && order.aiAnalysis.hasRisk;
                          const isSelected = modalSelectedIds.has(order.id);

                          return (
                            <tr key={order.id} className={`border-b border-gray-100 hover:bg-gray-50 ${isSelected ? 'bg-purple-50/30' : ''}`}>
                              <td className="p-3 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={isSelected}
                                  disabled={!hasRisk}
                                  onChange={() => {
                                    setModalSelectedIds(prev => {
                                      const next = new Set(prev);
                                      if (next.has(order.id)) next.delete(order.id);
                                      else next.add(order.id);
                                      return next;
                                    });
                                  }}
                                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 disabled:opacity-50"
                                />
                              </td>
                              <td className="p-3">
                                <div className="font-medium text-blue-600">{order.id}</div>
                                <div className="text-xs text-gray-500 mt-0.5">{order.spu}</div>
                              </td>
                              <td className="p-3 text-gray-700">
                                <span className={hasRisk ? "line-through text-gray-400" : ""}>{order.originalEta}</span>
                              </td>
                              <td className="p-3">
                                {!isScanned ? (
                                  <span className="text-gray-400 text-xs italic">待扫描...</span>
                                ) : hasRisk ? (
                                  <div className="flex items-center text-red-600 font-bold">
                                    {order.aiAnalysis.suggestedEta}
                                    <span className="ml-2 text-xs font-normal px-1.5 py-0.5 bg-red-100 rounded text-red-700">
                                      延期 {order.aiAnalysis.delayDays} 天
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex items-center text-emerald-600 text-xs">
                                    <CheckCircle2 className="w-3 h-3 mr-1" /> 正常
                                  </div>
                                )}
                              </td>
                              <td className="p-3 text-xs text-gray-600">
                                {hasRisk ? (
                                  <div className="flex items-start">
                                    <AlertTriangle className="w-3.5 h-3.5 text-orange-500 mr-1.5 mt-0.5 flex-shrink-0" />
                                    <span className="line-clamp-2">{order.aiAnalysis.reasons[0]?.text}</span>
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-5 border-t border-gray-100 bg-white flex justify-between items-center flex-shrink-0">
              <div className="text-sm text-gray-600">
                已选中 <span className="font-bold text-purple-600 mx-1">{modalSelectedIds.size}</span> 个存在风险的订单
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setBatchSuppliers([])}
                  className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={handleBatchReject}
                  disabled={modalSelectedIds.size === 0}
                  className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  批量不采纳 (忽略)
                </button>
                <button 
                  onClick={handleBatchAccept}
                  disabled={modalSelectedIds.size === 0}
                  className="px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  批量采纳 AI 建议
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. AI 供应商每日复盘报告 Modal */}
      {reportSuppliers.length > 0 && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-orange-50 to-white flex-shrink-0">
              <div className="flex items-center text-orange-900 font-bold text-lg">
                <Calendar className="w-5 h-5 mr-2 text-orange-600" />
                AI 每日复盘与改进建议 ({reportSuppliers.length} 个供应商)
              </div>
              <button onClick={() => setReportSuppliers([])} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/30 space-y-8">
              {reportSuppliers.map(supplier => {
                const reportData = dailyReportData[supplier];
                if (!reportData) return null;

                return (
                  <div key={supplier} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="bg-gray-100 px-5 py-3 border-b border-gray-200 flex items-center justify-between">
                      <div className="font-bold text-gray-800 flex items-center text-lg">
                        <Users className="w-5 h-5 mr-2 text-gray-500" />
                        {supplier}
                      </div>
                      <div className="text-sm text-gray-500">报告日期: {reportData.date}</div>
                    </div>
                    
                    <div className="p-5">
                      <div className="mb-6 bg-orange-50/50 p-4 rounded-lg border border-orange-100 flex items-start">
                        <Sparkles className="w-5 h-5 text-orange-500 mr-3 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-bold text-gray-800 mb-1">AI 今日诊断总结</h4>
                          <p className="text-gray-700 text-sm leading-relaxed">{reportData.summary}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {reportData.sections.map((section: any) => (
                          <div key={section.id} className={`rounded-lg border ${section.color} overflow-hidden`}>
                            <div className="px-4 py-3 bg-white/50 border-b border-inherit flex items-center justify-between">
                              <div className="flex items-center">
                                {section.icon}
                                <h4 className="font-bold text-gray-800 ml-2">{section.title}</h4>
                              </div>
                              <span className="text-xs text-gray-500">{section.desc}</span>
                            </div>
                            <div className="p-4 bg-white">
                              {section.items.length > 0 ? (
                                <table className="w-full text-left text-sm">
                                  <thead>
                                    <tr className="text-gray-500 border-b border-gray-100">
                                      <th className="pb-2 font-medium w-32">采购单号</th>
                                      <th className="pb-2 font-medium w-1/2">异常核实情况</th>
                                      <th className="pb-2 font-medium">AI 建议动作</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {section.items.map((item: any, idx: number) => (
                                      <tr key={idx} className="border-b border-gray-50 last:border-0">
                                        <td className="py-3 font-medium text-blue-600">{item.orderId}</td>
                                        <td className="py-3 text-gray-700 pr-4">{item.issue}</td>
                                        <td className="py-3 text-gray-600 flex items-start">
                                          <ArrowRight className="w-3.5 h-3.5 text-gray-400 mr-1.5 mt-0.5 flex-shrink-0" />
                                          <span>{item.aiAction}</span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <div className="text-center py-4 text-gray-400 text-sm flex items-center justify-center">
                                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> 今日无此类异常
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {reportSuppliers.filter(s => !dailyReportData[s]).length > 0 && (
                <div className="text-center py-8 text-gray-500">
                  部分供应商暂无今日复盘数据
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 bg-white flex justify-between items-center flex-shrink-0">
              <div className="text-sm text-gray-500">
                共生成 {reportSuppliers.filter(s => dailyReportData[s]).length} 份报告
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setReportSuppliers([])}
                  className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  关闭
                </button>
                <button 
                  onClick={() => setShowInternalWorkOrder(true)}
                  className="px-5 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors flex items-center"
                >
                  <ClipboardList className="w-4 h-4 mr-2" />
                  生成内部协同工单
                </button>
                <button 
                  onClick={() => setShowSupplierMessage(true)}
                  className="px-5 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center shadow-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  一键发送给供应商对齐
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. 内部协同工单 Modal */}
      {showInternalWorkOrder && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-blue-50 flex-shrink-0">
              <div className="flex items-center text-blue-900 font-bold text-lg">
                <ClipboardList className="w-5 h-5 mr-2 text-blue-600" />
                {internalWorkOrderData.title}
              </div>
              <button onClick={() => setShowInternalWorkOrder(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50 space-y-4">
              {internalWorkOrderData.tasks.map((task, idx) => (
                <div key={idx} className={`rounded-lg border ${task.color} overflow-hidden bg-white`}>
                  <div className="px-4 py-3 border-b border-inherit flex items-center bg-white/50">
                    {task.icon}
                    <h4 className="font-bold text-gray-800 ml-2">{task.department}</h4>
                  </div>
                  <div className="p-4">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-gray-500 border-b border-gray-100">
                          <th className="pb-2 font-medium w-24">采购单号</th>
                          <th className="pb-2 font-medium w-32">入库单 (ASN)</th>
                          <th className="pb-2 font-medium w-1/3">异常情况</th>
                          <th className="pb-2 font-medium">处理要求</th>
                        </tr>
                      </thead>
                      <tbody>
                        {task.items.map((item, i) => (
                          <tr key={i} className="border-b border-gray-50 last:border-0">
                            <td className="py-3 font-medium text-blue-600">{item.po}</td>
                            <td className="py-3 text-gray-600">{item.asn}</td>
                            <td className="py-3 text-gray-700 pr-2">{item.issue}</td>
                            <td className="py-3 text-red-600 font-medium">{item.action}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-5 border-t border-gray-100 bg-white flex justify-between items-center flex-shrink-0">
              <div className="text-sm text-gray-500">日期: {internalWorkOrderData.date}</div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowInternalWorkOrder(false)}
                  className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={() => {
                    alert("已成功派发至各仓储班组系统！");
                    setShowInternalWorkOrder(false);
                  }}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center shadow-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  确认派发工单
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. 发送给供应商对齐 Modal */}
      {showSupplierMessage && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-orange-50 flex-shrink-0">
              <div className="flex items-center text-orange-900 font-bold text-lg">
                <MessageSquare className="w-5 h-5 mr-2 text-orange-600" />
                发送给供应商对齐
              </div>
              <button onClick={() => setShowSupplierMessage(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <textarea 
                  className="w-full h-96 p-2 text-sm text-gray-700 focus:outline-none resize-none"
                  defaultValue={supplierMessageData.content}
                />
              </div>
            </div>
            
            <div className="p-5 border-t border-gray-100 bg-white flex justify-between items-center flex-shrink-0">
              <div className="text-sm text-gray-500">
                支持一键复制或直接发送至供应商微信/邮箱
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowSupplierMessage(false)}
                  className="px-5 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(supplierMessageData.content);
                    alert("话术已复制到剪贴板！");
                  }}
                  className="px-5 py-2 border border-orange-200 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors flex items-center"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  复制话术
                </button>
                <button 
                  onClick={() => {
                    alert("已成功发送至供应商系统/企微！");
                    setShowSupplierMessage(false);
                  }}
                  className="px-5 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center shadow-sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  直接发送
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
