import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  DatePicker,
  Form,
  FormItem,
  GateSchedulePanel,
  InfoItem,
  Input,
  InputNumber,
  LineChart,
  Modal,
  PanelCard,
  Popconfirm,
  ProgressBar,
  Select,
  StorageCurvePanel,
  Switch,
  Table,
  TabGroup,
  TagBadge,
  TaskStatus,
  ThresholdForm,
  TitleBar,
  Tooltip,
  useToast,
} from '../ui-kit';
import type {
  ChartSeries,
  ScheduleListItem,
  SelectOption,
  TableColumn,
  TaskStatusState,
  ThresholdValue,
} from '../ui-kit';
import { HaloButtonPreview } from './HaloButtonPreview';
import { HaloToggleButtonPreview } from './HaloToggleButtonPreview';
import './acrylic-components.css';

export const ACRYLIC_COMPONENT_GROUPS = [
  {
    id: 'basic',
    label: '基础组件',
    items: [
      { id: 'active-button', label: 'active-button' },
      { id: 'switch', label: 'switch' },
      { id: 'drag-bar', label: 'drag-bar' },
      { id: 'progress-bar', label: 'progress-bar' },
      { id: 'task-status', label: 'task-status' },
      { id: 'tag-badge', label: 'tag-badge' },
      { id: 'info-item', label: 'info-item' },
      { id: 'title-bar', label: 'title-bar' },
      { id: 'panel-card', label: 'panel-card' },
    ],
  },
  {
    id: 'form',
    label: '表单组件',
    items: [
      { id: 'input', label: 'input' },
      { id: 'input-number', label: 'input-number' },
      { id: 'select', label: 'select' },
      { id: 'date-picker', label: 'date-picker' },
      { id: 'form', label: 'form' },
      { id: 'form-item', label: 'form-item' },
    ],
  },
  {
    id: 'data',
    label: '数据展示',
    items: [
      { id: 'tab-group', label: 'tab-group' },
      { id: 'line-chart', label: 'line-chart' },
      { id: 'table', label: 'table' },
    ],
  },
  {
    id: 'feedback',
    label: '反馈组件',
    items: [
      { id: 'alert', label: 'alert' },
      { id: 'tooltip', label: 'tooltip' },
      { id: 'popconfirm', label: 'popconfirm' },
      { id: 'toast', label: 'toast' },
    ],
  },
  {
    id: 'overlays',
    label: '弹窗与面板',
    items: [
      { id: 'modal', label: 'modal' },
      { id: 'threshold-form', label: 'threshold-form' },
      { id: 'storage-curve-panel', label: 'storage-curve-panel' },
      { id: 'gate-schedule-panel', label: 'gate-schedule-panel' },
    ],
  },
] as const;

type GroupComponentId =
  (typeof ACRYLIC_COMPONENT_GROUPS)[number]['items'][number]['id'];

export type AcrylicComponentId = 'button' | GroupComponentId;

const ACRYLIC_COMPONENT_IDS = new Set<string>(
  [
    'button',
    ...ACRYLIC_COMPONENT_GROUPS.flatMap((group) =>
      group.items.map((item) => item.id),
    ),
  ],
);

export function isAcrylicComponentId(id: string): id is AcrylicComponentId {
  return ACRYLIC_COMPONENT_IDS.has(id);
}

const SELECT_OPTIONS: SelectOption[] = [
  { label: '常规预演', value: 'normal' },
  { label: '强降雨预演', value: 'storm' },
  { label: '应急调度', value: 'emergency' },
];

const TABS = [
  { value: 'plan-a', label: '方案 A' },
  { value: 'plan-b', label: '方案 B' },
  { value: 'plan-c', label: '方案 C' },
];

const CHART_LABELS = ['20:00', '22:00', '00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00'];
const CHART_SERIES: ChartSeries[] = [
  {
    name: '入库流量',
    color: 'var(--fui-chart-1)',
    area: true,
    data: [4200, 5600, 7100, 9400, 10200, 8800, 7600, 6400, 5200],
  },
  {
    name: '库水位',
    color: 'var(--fui-chart-3)',
    axis: 'right',
    data: [207.4, 207.9, 208.4, 209.0, 209.5, 209.8, 210.0, 209.9, 209.7],
  },
];

interface ReservoirRow extends Record<string, unknown> {
  id: number;
  station: string;
  type: string;
  inflow: string;
  level: string;
  online: boolean;
}

const TABLE_ROWS: ReservoirRow[] = [
  { id: 1, station: '黄前主坝', type: '水位站', inflow: '9,800', level: '208.42', online: true },
  { id: 2, station: '上港闸', type: '闸门站', inflow: '3,240', level: '207.86', online: true },
  { id: 3, station: '下港闸', type: '闸门站', inflow: '2,750', level: '207.54', online: false },
  { id: 4, station: '大津口', type: '雨量站', inflow: '1,280', level: '206.92', online: true },
];

const TABLE_COLUMNS: TableColumn<ReservoirRow>[] = [
  { key: 'station', label: '站点' },
  {
    key: 'type',
    label: '类型',
    render: (row) => <TagBadge type="info">{row.type}</TagBadge>,
  },
  { key: 'inflow', label: '入库流量', align: 'right' },
  { key: 'level', label: '库水位', align: 'right' },
  { key: 'online', label: '在线', type: 'tag', align: 'center' },
];

const INITIAL_GATES: ScheduleListItem[] = [
  { id: 1, name: '常规预泄方案', modifyTime: '2026-12-14 09:20' },
  { id: 2, name: '强降雨调度方案', modifyTime: '2026-12-14 10:05' },
  { id: 3, name: '保坝应急方案', modifyTime: '--' },
];

const TASK_LABELS: Record<TaskStatusState, string> = {
  idle: '等待同步',
  loading: '正在同步调度方案',
  success: '调度方案同步完成',
  error: '同步失败，请重试',
};

export function AcrylicComponentPreview({
  component,
}: {
  component: AcrylicComponentId;
}) {
  const toast = useToast();
  const [switchOn, setSwitchOn] = useState(true);
  const [progress, setProgress] = useState(42);
  const [taskStatus, setTaskStatus] = useState<TaskStatusState>('loading');
  const [inputValue, setInputValue] = useState('黄前水库');
  const [numberValue, setNumberValue] = useState(1200);
  const [selectValue, setSelectValue] = useState<string | number>('normal');
  const [dateValue, setDateValue] = useState<Date | number | null>(new Date(2026, 11, 2));
  const [monthValue, setMonthValue] = useState<Date | number | null>(new Date(2026, 11, 1));
  const [formName, setFormName] = useState('');
  const [formError, setFormError] = useState('');
  const [tab, setTab] = useState<string | number>('plan-a');
  const [selectedRows, setSelectedRows] = useState<Array<string | number>>([1]);
  const [modalOpen, setModalOpen] = useState(false);
  const [curveOpen, setCurveOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [gates, setGates] = useState<ScheduleListItem[]>(INITIAL_GATES);
  const [gateCurrent, setGateCurrent] = useState<string | number>(1);
  const [threshold, setThreshold] = useState<ThresholdValue>({
    type: 'water',
    value: '210.5',
    remark: '汛限水位',
  });

  useEffect(() => {
    setModalOpen(false);
    setCurveOpen(false);
    setGateOpen(false);
  }, [component]);

  const submitForm = () => {
    if (!formName.trim()) {
      setFormError('请输入站点名称');
      return;
    }

    setFormError('');
    toast.success(`已提交站点：${formName.trim()}`);
  };

  const renderDemo = () => {
    switch (component) {
      case 'button':
        return <HaloButtonPreview />;

      case 'active-button':
        return <HaloToggleButtonPreview />;

      case 'switch':
        return (
          <PanelCard title="Switch 开关" subtitle="受控状态">
            <div className="rx-demo-row">
              <Switch checked={switchOn} onCheckedChange={setSwitchOn} />
              <span className="rx-demo-text">{switchOn ? '自动同步已开启' : '自动同步已关闭'}</span>
            </div>
          </PanelCard>
        );

      case 'progress-bar':
        return (
          <PanelCard title="ProgressBar 进度条" subtitle="只读进度展示">
            <ProgressBar value={68} readOnly showValue aria-label="数据同步进度" />
          </PanelCard>
        );

      case 'drag-bar':
        return (
          <PanelCard title="DragBar 拖动条" subtitle="拖动或键盘调整">
            <ProgressBar
              value={progress}
              onChange={setProgress}
              showValue
              aria-label="调整进度"
            />
          </PanelCard>
        );

      case 'task-status':
        return (
          <PanelCard title="TaskStatus 任务状态" subtitle="点击切换状态">
            <div className="rx-demo-stack">
              <TaskStatus status={taskStatus} label={TASK_LABELS[taskStatus]} />
              <div className="rx-demo-row">
                {(['idle', 'loading', 'success', 'error'] as const).map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={status === taskStatus ? 'primary' : 'secondary'}
                    onClick={() => setTaskStatus(status)}
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </PanelCard>
        );

      case 'tag-badge':
        return (
          <PanelCard title="TagBadge 标签" subtitle="五种语义色">
            <div className="rx-demo-row">
              <TagBadge>默认</TagBadge>
              <TagBadge type="info">信息</TagBadge>
              <TagBadge type="success">正常</TagBadge>
              <TagBadge type="warn">预警</TagBadge>
              <TagBadge type="danger">告警</TagBadge>
            </div>
          </PanelCard>
        );

      case 'info-item':
        return (
          <PanelCard title="InfoItem 信息项" subtitle="标签 + 数值 + 单位">
            <div className="rx-demo-row rx-demo-row--spread">
              <InfoItem label="当前库水位" value="208.42" unit="m" />
              <InfoItem label="入库流量" value="9,800" unit="m³/s" />
              <InfoItem label="闸门开启" value="3 / 5" unit="孔" />
            </div>
          </PanelCard>
        );

      case 'title-bar':
        return (
          <PanelCard title="TitleBar 标题栏" subtitle="返回、副标题与操作区">
            <TitleBar
              title="黄前水库"
              subtitle="实时调度 · 2026-12-14"
              onBack={() => toast.show({ status: 'success', label: '已返回上一层' })}
              actions={<TagBadge type="success">在线</TagBadge>}
            />
          </PanelCard>
        );

      case 'panel-card':
        return (
          <PanelCard
            title="PanelCard 面板"
            subtitle="由现有 Card 组件承载的亚克力容器"
            extra={<TagBadge type="success">Card</TagBadge>}
          >
            <div className="rx-demo-callout">
              <strong>20% white acrylic</strong>
              <span>backdrop-filter: blur(20px) saturate(125%) · 25px radius · no border · no shadow</span>
            </div>
          </PanelCard>
        );

      case 'input':
        return (
          <PanelCard title="Input 输入框" subtitle="单位、清除与密码">
            <div className="rx-demo-stack">
              <Input value={inputValue} onValueChange={setInputValue} placeholder="站点名称" clearable />
              <Input type="password" defaultValue="reservoir2026" placeholder="访问口令" />
              <Input defaultValue="-1" invalid unit="m" placeholder="无效值" />
            </div>
          </PanelCard>
        );

      case 'input-number':
        return (
          <PanelCard title="InputNumber 数字输入" subtitle="步进 10，范围 0 – 2000">
            <InputNumber
              value={numberValue}
              min={0}
              max={2000}
              step={10}
              unit="m³/s"
              onChange={setNumberValue}
            />
          </PanelCard>
        );

      case 'select':
        return (
          <PanelCard title="Select 选择器" subtitle="键盘可操作的下拉层">
            <Select
              value={selectValue}
              options={SELECT_OPTIONS}
              onChange={setSelectValue}
              aria-label="预演模式"
            />
          </PanelCard>
        );

      case 'date-picker':
        return (
          <PanelCard title="DatePicker 日期选择" subtitle="日期与月份模式">
            <div className="rx-demo-stack">
              <DatePicker value={dateValue} onChange={setDateValue} aria-label="选择日期" />
              <DatePicker mode="month" value={monthValue} onChange={setMonthValue} aria-label="选择月份" />
            </div>
          </PanelCard>
        );

      case 'form':
        return (
          <PanelCard title="Form 表单" subtitle="带校验反馈的受控表单">
            <Form onSubmit={submitForm} labelWidth="88px" className="rx-demo-form">
              <FormItem label="站点名称" required htmlFor="demo-station" error={formError}>
                <Input
                  id="demo-station"
                  value={formName}
                  onValueChange={(value) => {
                    setFormName(value);
                    if (formError) setFormError('');
                  }}
                  placeholder="例如：黄前主坝"
                  clearable
                />
              </FormItem>
              <FormItem label="预演模式" htmlFor="demo-mode">
                <Select id="demo-mode" value={selectValue} options={SELECT_OPTIONS} onChange={setSelectValue} />
              </FormItem>
              <FormItem label="目标流量" htmlFor="demo-flow">
                <InputNumber
                  id="demo-flow"
                  value={numberValue}
                  min={0}
                  max={2000}
                  step={10}
                  unit="m³/s"
                  onChange={setNumberValue}
                />
              </FormItem>
              <FormItem>
                <div className="rx-demo-row">
                  <Button type="submit">提交表单</Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setFormName('');
                      setFormError('');
                    }}
                  >
                    重置
                  </Button>
                </div>
              </FormItem>
            </Form>
          </PanelCard>
        );

      case 'form-item':
        return (
          <PanelCard title="FormItem 表单项" subtitle="标签、必填、提示与错误">
            <Form labelWidth="88px" className="rx-demo-form">
              <FormItem label="站点名称" required hint="支持中英文与数字">
                <Input placeholder="请输入站点名称" />
              </FormItem>
              <FormItem label="报警阈值" error="阈值必须是大于 0 的数字">
                <Input defaultValue="-1" invalid unit="m" />
              </FormItem>
            </Form>
          </PanelCard>
        );

      case 'tab-group':
        return (
          <PanelCard title="TabGroup 标签页" subtitle="支持方向键切换">
            <div className="rx-demo-stack">
              <TabGroup tabs={TABS} value={tab} onChange={setTab} />
              <div className="rx-demo-callout">
                <strong>{TABS.find((item) => item.value === tab)?.label}</strong>
                <span>当前方案已加载，可继续调整调度参数。</span>
              </div>
            </div>
          </PanelCard>
        );

      case 'line-chart':
        return (
          <PanelCard
            title="LineChart 调度曲线"
            subtitle="双轴曲线与面积填充"
            extra={<TagBadge type="success">实时</TagBadge>}
          >
            <LineChart
              series={CHART_SERIES}
              xLabels={CHART_LABELS}
              yLeftLabel="m³/s"
              yRightLabel="m"
              yLeftMin={0}
              yLeftMax={12000}
              yRightMin={204}
              yRightMax={214}
              height={280}
            />
          </PanelCard>
        );

      case 'table':
        return (
          <PanelCard title="Table 表格" subtitle="可选择行与状态标记">
            <Table<ReservoirRow>
              columns={TABLE_COLUMNS}
              data={TABLE_ROWS}
              selectedKeys={selectedRows}
              onSelectionChange={setSelectedRows}
              footer={
                <span className="rx-demo-note">
                  已选择 {selectedRows.length} / {TABLE_ROWS.length} 个站点
                </span>
              }
            />
          </PanelCard>
        );

      case 'alert':
        return (
          <PanelCard title="Alert 提示" subtitle="四种语义色">
            <div className="rx-demo-stack">
              <Alert open title="信息提示" closable={false}>
                当前页面已经切换为浅色亚克力主题，所有文字使用深色油墨。
              </Alert>
              <Alert open tone="success" title="同步完成" closable={false}>
                调度方案已成功同步到 3 个站点。
              </Alert>
              <Alert open tone="warning" title="阈值提醒" closable={false}>
                当前库水位正在接近汛限水位，请留意后续变化。
              </Alert>
              <Alert open tone="danger" title="连接异常" closable={false}>
                下港闸暂时离线，数据将在恢复连接后重新同步。
              </Alert>
            </div>
          </PanelCard>
        );

      case 'tooltip':
        return (
          <PanelCard title="Tooltip 提示气泡" subtitle="悬停或聚焦触发">
            <Tooltip content="提示层使用亚克力背景与背景模糊">
              <Button variant="secondary">悬停查看 Tooltip</Button>
            </Tooltip>
          </PanelCard>
        );

      case 'popconfirm':
        return (
          <PanelCard title="Popconfirm 确认气泡" subtitle="带确认与取消操作">
            <Popconfirm
              title="确认删除这个方案？"
              description="删除后将无法恢复。"
              tone="danger"
              confirmText="删除"
              onConfirm={() => toast.success('方案已删除')}
            >
              <Button variant="secondary" tone="danger">删除方案</Button>
            </Popconfirm>
          </PanelCard>
        );

      case 'toast':
        return (
          <PanelCard title="Toast 轻提示" subtitle="从右下角出现">
            <div className="rx-demo-row">
              <Button size="sm" onClick={() => toast.success('数据同步完成')}>成功提示</Button>
              <Button size="sm" variant="secondary" tone="danger" onClick={() => toast.error('同步失败')}>
                失败提示
              </Button>
            </div>
          </PanelCard>
        );

      case 'modal':
        return (
          <PanelCard title="Modal 弹窗" subtitle="Portal、焦点管理与 ESC 关闭">
            <div className="rx-demo-stack">
              <p className="rx-demo-note">弹窗内部同样使用半透明玻璃表面。</p>
              <Button onClick={() => setModalOpen(true)}>打开弹窗</Button>
            </div>
          </PanelCard>
        );

      case 'threshold-form':
        return (
          <PanelCard title="ThresholdForm 阈值表单" subtitle="嵌入页面或弹窗">
            <ThresholdForm value={threshold} onChange={setThreshold} />
          </PanelCard>
        );

      case 'storage-curve-panel':
        return (
          <PanelCard title="StorageCurvePanel 库容曲线" subtitle="LineChart + DatePicker + Modal">
            <div className="rx-demo-stack">
              <p className="rx-demo-note">组合曲线、年份选择与全屏遮罩。</p>
              <Button variant="secondary" onClick={() => setCurveOpen(true)}>查看库容曲线</Button>
            </div>
          </PanelCard>
        );

      case 'gate-schedule-panel':
        return (
          <PanelCard title="GateSchedulePanel 闸门调度" subtitle="列表、曲线与操作区">
            <div className="rx-demo-stack">
              <p className="rx-demo-note">当前共 {gates.length} 个调度方案。</p>
              <Button variant="secondary" onClick={() => setGateOpen(true)}>打开闸门调度</Button>
            </div>
          </PanelCard>
        );
    }
  };

  return (
    <div className="rx-component-preview">
      {renderDemo()}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="保存告警阈值"
        onConfirm={() => {
          setModalOpen(false);
          toast.success(`阈值已保存：${threshold.value} m`);
        }}
      >
        <ThresholdForm value={threshold} onChange={setThreshold} />
      </Modal>

      <StorageCurvePanel open={curveOpen} onClose={() => setCurveOpen(false)} />

      <GateSchedulePanel
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        list={gates}
        currentId={gateCurrent}
        onSelect={(item) => setGateCurrent(item.id)}
        onCreate={() => {
          const id = Date.now();
          setGates((list) => [...list, { id, name: `新调度方案 ${list.length + 1}`, modifyTime: '--' }]);
          setGateCurrent(id);
        }}
        onRemove={(item) => {
          setGates((list) => list.filter((entry) => entry.id !== item.id));
        }}
        onApply={() => {
          setGateOpen(false);
          toast.success('调度方案已应用');
        }}
      />
    </div>
  );
}
