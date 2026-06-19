## 1. 架构设计

```mermaid
flowchart LR
    A["浏览器前端 React+TS"] --> B["Zustand 状态管理"]
    B --> C["游戏数据层（关卡、项目、评分）"]
    C --> D["本地存储 localStorage"]
    A --> E["路由 React Router"]
    E --> F["首页"]
    E --> G["游戏页"]
    E --> H["复盘页"]
    E --> I["排行榜页"]
```

## 2. 技术说明
- **前端**: React@18 + TypeScript + tailwindcss@3 + Vite
- **路由**: react-router-dom@6
- **状态管理**: zustand
- **图表**: recharts（雷达图）
- **拖拽**: @dnd-kit/core + @dnd-kit/sortable
- **图标**: lucide-react
- **后端**: 无后端，纯前端静态应用
- **数据持久化**: localStorage
- **数据来源**: Mock 数据，内置真实口腔诊所项目和价格

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页，关卡选择 |
| /level/:id | 关卡游戏页 |
| /review/:id | 案例复盘页 |
| /leaderboard/:id | 排行榜页 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    LEVEL ||--o{ ITEM : "包含"
    LEVEL ||--o{ SCORE_RULE : "评分规则"
    PLAYER_ATTEMPT ||--|| LEVEL : "属于"
    PLAYER_ATTEMPT ||--o{ PACKAGE_ITEM : "套餐项目"
    PLAYER_ATTEMPT ||--|| SCORE : "评分"

    LEVEL {
        string id
        string title
        string description
        string scenario
        string difficulty
        object storeContext
        object targetPatient
        array availableItemIds
    }

    ITEM {
        string id
        string name
        string category
        number cost
        number suggestedPrice
        number duration_min
        string description
    }

    PACKAGE_ITEM {
        string itemId
        number quantity
    }

    PLAYER_ATTEMPT {
        string id
        string levelId
        array packageItems
        number originalPrice
        number activityPrice
        array gifts
        number followUpCount
        SCORE score
        string playerName
    }

    SCORE {
        number profit
        number clarity
        number executability
        number commitment
        string feedback
    }
```

### 4.2 核心数据结构（TypeScript）

```typescript
interface Item {
  id: string;
  name: string;
  category: 'cleaning' | 'filling' | 'orthodontics' | 'pediatric' | 'implant' | 'examination' | 'whitening';
  cost: number;
  suggestedPrice: number;
  durationMin: number;
  description: string;
  consumables?: string[];
}

interface Level {
  id: string;
  title: string;
  description: string;
  scenario: 'community' | 'business' | 'pediatric' | 'high-end';
  difficulty: 1 | 2 | 3 | 4 | 5;
  storeContext: {
    storeType: string;
    location: string;
    season: string;
    monthlyCost: number;
    doctorSchedule: {
      totalDoctors: number;
      availableSlotsPerDay: number;
      peakHours: string[];
    };
    availableConsumables: string[];
    inventory: Record<string, number>;
  };
  targetPatient: {
    ageRange: string;
    incomeLevel: string;
    painPoints: string[];
    decisionMakingStyle: string;
  };
  availableItemIds: string[];
  idealPriceRange: {
    min: number;
    max: number;
  };
  passScore: number;
}

interface PackageConfig {
  items: { itemId: string; quantity: number }[];
  originalPrice: number;
  activityPrice: number;
  gifts: string[];
  followUpCount: number;
}

interface ScoreResult {
  profit: number;
  clarity: number;
  executability: number;
  commitment: number;
  total: number;
  feedback: {
    profit: string;
    clarity: string;
    executability: string;
    commitment: string;
  };
}
```
