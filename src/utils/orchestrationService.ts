export interface OrchestrationConfig {
  projectId: string;
  framework: string;
  repository: string;
  branch: string;
  scope: 'full' | 'partial' | 'incremental';
  executionMode: 'auto' | 'semi-auto' | 'manual';
  options: {
    includeTests: boolean;
    includeDocs: boolean;
    dryRun: boolean;
    parallelSteps: boolean;
  };
  createdAt: string;
  status: 'pending' | 'scanning' | 'planning' | 'applying' | 'validating' | 'completed' | 'failed';
}

export interface WorkflowStep {
  id: string;
  phase: 'scan' | 'plan' | 'apply' | 'validate';
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  startedAt?: string;
  completedAt?: string;
  duration?: number;
  logs: string[];
  artifacts: string[];
  details?: Record<string, any>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  phase: string;
  step: string;
  message: string;
  metadata?: Record<string, any>;
}

export interface DiffEntry {
  id: string;
  filePath: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  oldContent?: string;
  newContent?: string;
  additions: number;
  deletions: number;
  phase: string;
}

export interface ArtifactItem {
  id: string;
  name: string;
  type: 'log' | 'report' | 'diff' | 'zip' | 'json' | 'xml' | 'html';
  size: string;
  phase: string;
  createdAt: string;
  downloadUrl?: string;
  content?: string;
}

const ORCH_CONFIG_KEY = (projectId: string) => `orch_config_${projectId}`;
const ORCH_STEPS_KEY = (projectId: string) => `orch_steps_${projectId}`;
const ORCH_LOGS_KEY = (projectId: string) => `orch_logs_${projectId}`;
const ORCH_DIFFS_KEY = (projectId: string) => `orch_diffs_${projectId}`;
const ORCH_ARTIFACTS_KEY = (projectId: string) => `orch_artifacts_${projectId}`;

class OrchestrationService {
  getConfig(projectId: string): OrchestrationConfig | null {
    const raw = localStorage.getItem(ORCH_CONFIG_KEY(projectId));
    return raw ? JSON.parse(raw) : null;
  }

  setConfig(projectId: string, config: OrchestrationConfig): void {
    localStorage.setItem(ORCH_CONFIG_KEY(projectId), JSON.stringify(config));
  }

  getSteps(projectId: string): WorkflowStep[] {
    const raw = localStorage.getItem(ORCH_STEPS_KEY(projectId));
    return raw ? JSON.parse(raw) : [];
  }

  setSteps(projectId: string, steps: WorkflowStep[]): void {
    localStorage.setItem(ORCH_STEPS_KEY(projectId), JSON.stringify(steps));
  }

  getLogs(projectId: string): AuditLogEntry[] {
    const raw = localStorage.getItem(ORCH_LOGS_KEY(projectId));
    return raw ? JSON.parse(raw) : [];
  }

  addLog(projectId: string, entry: AuditLogEntry): void {
    const logs = this.getLogs(projectId);
    logs.push(entry);
    localStorage.setItem(ORCH_LOGS_KEY(projectId), JSON.stringify(logs));
  }

  getDiffs(projectId: string): DiffEntry[] {
    const raw = localStorage.getItem(ORCH_DIFFS_KEY(projectId));
    return raw ? JSON.parse(raw) : [];
  }

  setDiffs(projectId: string, diffs: DiffEntry[]): void {
    localStorage.setItem(ORCH_DIFFS_KEY(projectId), JSON.stringify(diffs));
  }

  getArtifacts(projectId: string): ArtifactItem[] {
    const raw = localStorage.getItem(ORCH_ARTIFACTS_KEY(projectId));
    return raw ? JSON.parse(raw) : [];
  }

  addArtifact(projectId: string, artifact: ArtifactItem): void {
    const artifacts = this.getArtifacts(projectId);
    artifacts.push(artifact);
    localStorage.setItem(ORCH_ARTIFACTS_KEY(projectId), JSON.stringify(artifacts));
  }

  reset(projectId: string): void {
    localStorage.removeItem(ORCH_CONFIG_KEY(projectId));
    localStorage.removeItem(ORCH_STEPS_KEY(projectId));
    localStorage.removeItem(ORCH_LOGS_KEY(projectId));
    localStorage.removeItem(ORCH_DIFFS_KEY(projectId));
    localStorage.removeItem(ORCH_ARTIFACTS_KEY(projectId));
  }

  seedDemoData(projectId: string): void {
    if (this.getConfig(projectId)) return;

    const config: OrchestrationConfig = {
      projectId,
      framework: 'Spring Boot 3.x Migration',
      repository: 'github.com/enterprise/legacy-banking-api',
      branch: 'main',
      scope: 'full',
      executionMode: 'semi-auto',
      options: { includeTests: true, includeDocs: true, dryRun: false, parallelSteps: true },
      createdAt: new Date().toISOString(),
      status: 'completed',
    };
    this.setConfig(projectId, config);

    const now = new Date();
    const steps: WorkflowStep[] = [
      {
        id: 'scan-1', phase: 'scan', name: 'Repository Cloning', status: 'completed',
        startedAt: new Date(now.getTime() - 3600000).toISOString(),
        completedAt: new Date(now.getTime() - 3540000).toISOString(),
        duration: 60, logs: ['Cloning repository...', 'Repository cloned successfully (142MB)', 'Branch main checked out'],
        artifacts: ['clone-log.txt'],
      },
      {
        id: 'scan-2', phase: 'scan', name: 'Dependency Analysis', status: 'completed',
        startedAt: new Date(now.getTime() - 3540000).toISOString(),
        completedAt: new Date(now.getTime() - 3480000).toISOString(),
        duration: 120, logs: ['Analyzing pom.xml...', 'Found 47 dependencies', '12 outdated dependencies identified'],
        artifacts: ['dependency-report.json'],
        details: { outdatedDeps: 12, vulnerabilities: 3 }
      },
      {
        id: 'scan-3', phase: 'scan', name: 'Codebase Scan', status: 'completed',
        startedAt: new Date(now.getTime() - 3480000).toISOString(),
        completedAt: new Date(now.getTime() - 3300000).toISOString(),
        duration: 180, logs: ['Scanning Java sources...', 'Found 1,247 Java files', 'Identified 89 Struts Actions', '214 JSP files found'],
        artifacts: ['scan-report.json'],
        details: { filesScanned: 1247, issuesFound: 156, patternsDetected: ['struts-action', 'jsp-view', 'hibernate-cfg'] }
      },
      {
        id: 'plan-1', phase: 'plan', name: 'Migration Plan Generation', status: 'completed',
        startedAt: new Date(now.getTime() - 3300000).toISOString(),
        completedAt: new Date(now.getTime() - 3000000).toISOString(),
        duration: 300, logs: ['Generating migration plan...', 'Selected 5 migration patterns', 'Estimated effort: 340 hours'],
        artifacts: ['migration-plan.json', 'effort-estimate.json'],
        details: { patterns: 5, estimatedHours: 340, filesToModify: 423 }
      },
      {
        id: 'plan-2', phase: 'plan', name: 'Step Mapping', status: 'completed',
        startedAt: new Date(now.getTime() - 3000000).toISOString(),
        completedAt: new Date(now.getTime() - 2940000).toISOString(),
        duration: 90, logs: ['Mapping agents to steps...', '8 custom agents assigned', '3 lego components selected'],
        artifacts: ['step-map.json'],
        details: { agentsAssigned: 8, legosUsed: 3 }
      },
      {
        id: 'apply-1', phase: 'apply', name: 'Code Transformation', status: 'completed',
        startedAt: new Date(now.getTime() - 2940000).toISOString(),
        completedAt: new Date(now.getTime() - 1800000).toISOString(),
        duration: 1140, logs: ['Applying Jakarta EE migration...', 'Transforming Struts to Spring...', 'Migrating JSP to Thymeleaf...', '423 files modified', '89 files added'],
        artifacts: ['transform-log.txt', 'modified-files.json'],
        details: { filesModified: 423, filesAdded: 89, filesDeleted: 12 }
      },
      {
        id: 'apply-2', phase: 'apply', name: 'Test Generation', status: 'completed',
        startedAt: new Date(now.getTime() - 1800000).toISOString(),
        completedAt: new Date(now.getTime() - 1500000).toISOString(),
        duration: 300, logs: ['Generating JUnit 5 tests...', '214 test files created', 'Coverage: 78%'],
        artifacts: ['test-generation-report.json'],
        details: { testsGenerated: 214, coverage: 78 }
      },
      {
        id: 'validate-1', phase: 'validate', name: 'Compilation Check', status: 'completed',
        startedAt: new Date(now.getTime() - 1500000).toISOString(),
        completedAt: new Date(now.getTime() - 1440000).toISOString(),
        duration: 60, logs: ['Running Maven compile...', 'BUILD SUCCESS', '0 compilation errors'],
        artifacts: ['compile-log.txt'],
        details: { errors: 0, warnings: 12 }
      },
      {
        id: 'validate-2', phase: 'validate', name: 'Unit Test Execution', status: 'completed',
        startedAt: new Date(now.getTime() - 1440000).toISOString(),
        completedAt: new Date(now.getTime() - 1200000).toISOString(),
        duration: 240, logs: ['Running tests...', 'Tests run: 214, Failures: 3, Errors: 1', '97% pass rate'],
        artifacts: ['surefire-report.xml', 'test-summary.html'],
        details: { total: 214, passed: 210, failed: 3, skipped: 1 }
      },
      {
        id: 'validate-3', phase: 'validate', name: 'Regression Testing', status: 'completed',
        startedAt: new Date(now.getTime() - 1200000).toISOString(),
        completedAt: new Date(now.getTime() - 600000).toISOString(),
        duration: 600, logs: ['Executing regression suite...', '1,847 scenarios executed', 'All critical paths passed'],
        artifacts: ['regression-report.html'],
        details: { scenarios: 1847, passed: 1847, failed: 0 }
      },
      {
        id: 'validate-4', phase: 'validate', name: 'Final Validation', status: 'completed',
        startedAt: new Date(now.getTime() - 600000).toISOString(),
        completedAt: new Date(now.getTime() - 300000).toISOString(),
        duration: 300, logs: ['Security scan passed', 'Performance benchmarks met', 'Compliance check passed'],
        artifacts: ['validation-summary.json', 'security-scan.json', 'performance-report.json'],
        details: { securityIssues: 0, performanceMet: true, compliancePassed: true }
      },
    ];
    this.setSteps(projectId, steps);

    const logs: AuditLogEntry[] = [];
    steps.forEach(s => {
      s.logs.forEach((msg, i) => {
        logs.push({
          id: `log-${s.id}-${i}`,
          timestamp: s.startedAt || new Date().toISOString(),
          level: msg.includes('error') || msg.includes('FAIL') || msg.includes('failed') ? 'error' : msg.includes('SUCCESS') || msg.includes('passed') ? 'success' : 'info',
          phase: s.phase,
          step: s.name,
          message: msg,
          metadata: s.details,
        });
      });
    });
    localStorage.setItem(ORCH_LOGS_KEY(projectId), JSON.stringify(logs));

    const diffs: DiffEntry[] = [
      { id: 'diff-1', filePath: 'src/main/java/com/banking/controller/AccountController.java', status: 'modified', additions: 34, deletions: 89, phase: 'apply', oldContent: 'public class AccountController extends ActionForm {\n  private String accountNumber;\n  // ...\n}', newContent: '@RestController\n@RequestMapping("/api/accounts")\npublic class AccountController {\n  @GetMapping\n  public ResponseEntity<List<Account>> getAccounts() {\n    // ...\n  }\n}' },
      { id: 'diff-2', filePath: 'src/main/webapp/WEB-INF/views/account.jsp', status: 'deleted', additions: 0, deletions: 145, phase: 'apply' },
      { id: 'diff-3', filePath: 'src/main/resources/templates/account.html', status: 'added', additions: 78, deletions: 0, phase: 'apply', newContent: '<!DOCTYPE html>\n<html xmlns:th="http://www.thymeleaf.org">\n<head><title>Accounts</title></head>\n<body>\n  <div th:each="account : ${accounts}">\n    <span th:text="${account.number}"></span>\n  </div>\n</body>\n</html>' },
      { id: 'diff-4', filePath: 'pom.xml', status: 'modified', additions: 45, deletions: 32, phase: 'apply' },
      { id: 'diff-5', filePath: 'src/main/java/com/banking/service/TransactionService.java', status: 'modified', additions: 12, deletions: 8, phase: 'apply' },
      { id: 'diff-6', filePath: 'src/test/java/com/banking/controller/AccountControllerTest.java', status: 'added', additions: 124, deletions: 0, phase: 'apply' },
    ];
    this.setDiffs(projectId, diffs);

    const artifacts: ArtifactItem[] = [
      { id: 'art-1', name: 'clone-log.txt', type: 'log', size: '12 KB', phase: 'scan', createdAt: new Date(now.getTime() - 3540000).toISOString(), content: 'Cloning repository...\nRepository cloned successfully (142MB)\nBranch main checked out' },
      { id: 'art-2', name: 'dependency-report.json', type: 'json', size: '8 KB', phase: 'scan', createdAt: new Date(now.getTime() - 3480000).toISOString(), content: JSON.stringify({ outdatedDeps: 12, vulnerabilities: 3, totalDeps: 47 }, null, 2) },
      { id: 'art-3', name: 'scan-report.json', type: 'json', size: '24 KB', phase: 'scan', createdAt: new Date(now.getTime() - 3300000).toISOString(), content: JSON.stringify({ filesScanned: 1247, issuesFound: 156 }, null, 2) },
      { id: 'art-4', name: 'migration-plan.json', type: 'json', size: '18 KB', phase: 'plan', createdAt: new Date(now.getTime() - 3000000).toISOString(), content: JSON.stringify({ patterns: 5, estimatedHours: 340 }, null, 2) },
      { id: 'art-5', name: 'effort-estimate.json', type: 'json', size: '6 KB', phase: 'plan', createdAt: new Date(now.getTime() - 3000000).toISOString() },
      { id: 'art-6', name: 'transform-log.txt', type: 'log', size: '56 KB', phase: 'apply', createdAt: new Date(now.getTime() - 1800000).toISOString() },
      { id: 'art-7', name: 'modified-files.json', type: 'json', size: '12 KB', phase: 'apply', createdAt: new Date(now.getTime() - 1800000).toISOString() },
      { id: 'art-8', name: 'surefire-report.xml', type: 'xml', size: '128 KB', phase: 'validate', createdAt: new Date(now.getTime() - 1200000).toISOString() },
      { id: 'art-9', name: 'test-summary.html', type: 'html', size: '45 KB', phase: 'validate', createdAt: new Date(now.getTime() - 1200000).toISOString() },
      { id: 'art-10', name: 'regression-report.html', type: 'html', size: '234 KB', phase: 'validate', createdAt: new Date(now.getTime() - 600000).toISOString() },
      { id: 'art-11', name: 'validation-summary.json', type: 'json', size: '4 KB', phase: 'validate', createdAt: new Date(now.getTime() - 300000).toISOString() },
      { id: 'art-12', name: 'security-scan.json', type: 'json', size: '9 KB', phase: 'validate', createdAt: new Date(now.getTime() - 300000).toISOString() },
      { id: 'art-13', name: 'performance-report.json', type: 'json', size: '15 KB', phase: 'validate', createdAt: new Date(now.getTime() - 300000).toISOString() },
      { id: 'art-14', name: 'migration-bundle.zip', type: 'zip', size: '2.4 MB', phase: 'apply', createdAt: new Date(now.getTime() - 1800000).toISOString() },
    ];
    localStorage.setItem(ORCH_ARTIFACTS_KEY(projectId), JSON.stringify(artifacts));
  }
}

export const orchestrationService = new OrchestrationService();
