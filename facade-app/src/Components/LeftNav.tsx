import React from "react";
import {
  Sidenav as RSuiteSidenav,
  Dropdown as RSuiteDropdown,
  Nav as RSuiteNav,
  Icon as RSuiteIcon,
} from "rsuite";
import { Props } from "../interface/Props";
import { LevelInformation, VulnerabilityDefinition } from "../interface/State";

interface LeftNavState {
  // Event keys of the open drop downs, shared by the menus of all applications.
  openKeys: Array<string>;
}

export default class LeftNav extends React.Component<Props, LeftNavState> {
  // Toggle of the drop down that was opened last.
  _openedToggle?: Element;

  constructor(props: Props) {
    super(props);
    const { activeApplication } = props.globalState;
    this.state = {
      openKeys: activeApplication ? [activeApplication] : [],
    };
    this._handleOpenChange = this._handleOpenChange.bind(this);
    this._handleTransitionEnd = this._handleTransitionEnd.bind(this);
    this._handleVulnerabilityLevelSelect =
      this._handleVulnerabilityLevelSelect.bind(this);
    this._handleVulnerabilityTypeSelect =
      this._handleVulnerabilityTypeSelect.bind(this);
  }

  /**
   * Keeps at most one vulnerability drop down open: opening one closes the
   * previous one. Application drop downs are not affected.
   */
  _handleOpenChange(openKeys: Array<string>, event: React.SyntheticEvent) {
    const openedKey = openKeys.find(
      (key) => !this.state.openKeys.includes(key)
    );
    const isApplication = (key: string) =>
      this.props.globalState.applicationData?.some(
        ({ applicationName }) => applicationName === key
      );
    if (openedKey && !isApplication(openedKey)) {
      openKeys = openKeys.filter(
        (key) => key === openedKey || isApplication(key)
      );
    }
    this._openedToggle = openedKey ? event.currentTarget : undefined;
    this.setState({ openKeys });
  }

  /**
   * Closing a long drop down can push the one below it, which was just opened,
   * out of the visible area, so scroll back to it once the menu has resized.
   */
  _handleTransitionEnd(event: React.TransitionEvent) {
    if (event.propertyName === "height") {
      this._openedToggle?.scrollIntoView({ block: "nearest" });
    }
  }

  _handleVulnerabilityLevelSelect(
    applicationName: string,
    vulnerabilityName: string,
    levelIdentifier: string
  ) {
    this.props.setGlobalState({
      activeApplication: applicationName,
      activeVulnerability: vulnerabilityName,
      activeLevel: levelIdentifier,
      activateHomePage: false,
      activateAboutUsPage: false,
      showHints: false,
    });
  }

  _handleVulnerabilityTypeSelect(
    applicationName: string,
    vulnerabilityName: string
  ) {
    this.props.setGlobalState({
      activeApplication: applicationName,
      activeVulnerability: vulnerabilityName,
      activeLevel: undefined,
      activateHomePage: false,
      activateAboutUsPage: false,
      showHints: false,
    });
  }

  _getApplicationVulnerabilityLevels(
    applicationName: string,
    vulnerabilityName: string,
    levels: Array<LevelInformation>
  ) {
    const { activeApplication, activeVulnerability, activeLevel } =
      this.props.globalState;
    return (
      <RSuiteDropdown
        eventKey={applicationName + "." + vulnerabilityName}
        title={vulnerabilityName}
        activeKey={
          activeApplication + "." + activeVulnerability + "." + activeLevel
        }
        onOpen={() =>
          this._handleVulnerabilityTypeSelect(
            applicationName,
            vulnerabilityName
          )
        }
        className="VulnerableApp-Facade-LeftNav-Vulnerability-Level"
        data-testid={applicationName + "." + vulnerabilityName}
      >
        {levels.map((vulnerabilityLevel) => (
          <RSuiteDropdown.Item
            eventKey={
              applicationName +
              "." +
              vulnerabilityName +
              "." +
              vulnerabilityLevel.levelIdentifier
            }
            icon={
              vulnerabilityLevel.variant === "SECURE" ? (
                <RSuiteIcon icon="lock" />
              ) : (
                <RSuiteIcon icon="unlock" />
              )
            }
            onSelect={() =>
              this._handleVulnerabilityLevelSelect(
                applicationName,
                vulnerabilityName,
                vulnerabilityLevel.levelIdentifier
              )
            }
            data-testid={
              applicationName +
              "." +
              vulnerabilityName +
              "." +
              vulnerabilityLevel.levelIdentifier
            }
          >
            {vulnerabilityLevel.levelIdentifier}
          </RSuiteDropdown.Item>
        ))}
      </RSuiteDropdown>
    );
  }

  _getApplicationVulnerabilities(
    applicationName: string,
    vulnerabilityDefinition: Array<VulnerabilityDefinition>
  ) {
    return (
      <RSuiteSidenav
        openKeys={this.state.openKeys}
        onOpenChange={this._handleOpenChange}
      >
        <RSuiteSidenav.Body>
          <RSuiteNav>
            <RSuiteDropdown
              eventKey={applicationName}
              title={applicationName}
              className="VulnerableApp-Facade-LeftNav-Application"
              icon={<RSuiteIcon icon="server" role={"img"} />}
            >
              <RSuiteDropdown.Item divider />
              {vulnerabilityDefinition.map((vulnerabilityDefinition) =>
                this._getApplicationVulnerabilityLevels(
                  applicationName,
                  vulnerabilityDefinition.name,
                  vulnerabilityDefinition.levels
                )
              )}
            </RSuiteDropdown>
          </RSuiteNav>
        </RSuiteSidenav.Body>
      </RSuiteSidenav>
    );
  }

  render() {
    const { isSuccessfullyLoaded, applicationData } = this.props.globalState;
    if (isSuccessfullyLoaded && applicationData) {
      return (
        <div
          data-testid={"LEFT_NAV_CONTAINER"}
          onTransitionEnd={this._handleTransitionEnd}
        >
          {applicationData.map((applicationData) => {
            let applicationName = applicationData.applicationName;
            let vulnerabilityDefinitions =
              applicationData.vulnerabilityDefinitions;
            return this._getApplicationVulnerabilities(
              applicationName,
              vulnerabilityDefinitions
            );
          })}
        </div>
      );
    }
    return <div />;
  }
}
