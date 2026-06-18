# AEM Interview Answers + Solutions — Most Relevant 360° Guide

## Key Summary

AEM interviews usually test **Sling + JCR + OSGi + HTL + Sling Models + Dispatcher + caching + Core Components + editable templates + AEM Cloud + headless/GraphQL + troubleshooting**. A strong answer should connect these layers together: **browser request → Dispatcher/CDN → Sling resource resolution → component/resource type → Sling Model/HTL → JCR/Oak repository → response/cache**. Adobe describes AEM as a Cloud Service using logical, service, system, and development architecture views, while Dispatcher acts as a performance and security layer between CDN/Apache and AEM Publish. ([Experience League][1])

---

# 1. AEM Core Concepts

## 1. What is AEM?

**Answer:**
AEM, Adobe Experience Manager, is an enterprise CMS and digital experience platform used to create, manage, publish, and deliver websites, assets, forms, content fragments, experience fragments, and headless content.

It combines:

* **AEM Sites** — page/content management
* **AEM Assets** — DAM
* **AEM Forms** — adaptive forms and document workflows
* **AEM Screens** — digital signage
* **AEM Cloud Service** — cloud-native AEM delivery model

---

## 2. What is the difference between Author and Publish?

**Author** is used by content authors, editors, marketers, and admins to create and manage content.

**Publish** is used to serve approved content to end users.

| Area      | Author                     | Publish                        |
| --------- | -------------------------- | ------------------------------ |
| Audience  | Internal users             | Public users                   |
| Purpose   | Create/edit/review content | Serve live content             |
| Access    | Authenticated              | Usually anonymous              |
| Caching   | Usually less cached        | Dispatcher/CDN heavily cached  |
| Workflows | Yes                        | Usually no authoring workflows |

---

## 3. What is JCR?

**Answer:**
JCR stands for **Java Content Repository**. It is a standard API for storing hierarchical content as nodes and properties. AEM stores pages, assets, templates, components, configurations, users, and metadata in a JCR-compatible repository.

Example structure:

```txt
/content/site/en/home
  jcr:content
    jcr:title = "Home"
    sling:resourceType = "myproject/components/page"
```

---

## 4. What is Apache Jackrabbit Oak?

**Answer:**
Oak is the modern content repository implementation used by AEM. It provides scalable storage, indexing, querying, versioning, and repository access.

AEM uses Oak for:

* Node storage
* Query execution
* Indexing
* Access control evaluation
* Versioning
* Observation

---

## 5. What is Sling?

**Answer:**
Apache Sling is the web framework used by AEM. It maps HTTP requests to JCR resources and renders them using scripts, servlets, Sling Models, or other resource-based logic.

Simple idea:

```txt
URL request
→ Sling resolves resource
→ Reads sling:resourceType
→ Finds component script/servlet
→ Renders response
```

---

## 6. What is OSGi?

**Answer:**
OSGi is the modular Java framework used in AEM. It manages bundles, services, dependencies, configurations, and lifecycle.

In AEM, most backend code is deployed as OSGi bundles.

---

## 7. What is Dispatcher?

**Answer:**
Dispatcher is Adobe’s caching and security layer, usually installed as an Apache HTTP Server module in front of AEM Publish. It improves performance by caching pages/assets and improves security by filtering requests. Adobe’s Cloud Service docs describe Dispatcher as part of content delivery and local validation/debugging workflows. ([Experience League][2])

---

## 8. What is the difference between `/apps` and `/libs`?

**Answer:**

| Path    | Purpose                                 |
| ------- | --------------------------------------- |
| `/libs` | Adobe-provided product code/components  |
| `/apps` | Project-specific custom code/components |

Never modify `/libs` directly because upgrades can overwrite it. Instead, use overlaying or proxy components.

---

## 9. What is `/content`?

**Answer:**
`/content` stores actual website content, pages, experience fragments, and sometimes site-specific authored structures.

Example:

```txt
/content/my-site/us/en/home
```

---

## 10. What is `/conf`?

**Answer:**
`/conf` stores editable templates, content policies, context-aware configurations, and site-level configurations.

Example:

```txt
/conf/my-site/settings/wcm/templates
/conf/my-site/settings/wcm/policies
```

---

# 2. Sling Resource Resolution

## 11. How does AEM resolve a request?

**Answer:**

Example URL:

```txt
/content/site/en/home.html
```

Flow:

```txt
Browser
→ Dispatcher/CDN
→ AEM Publish
→ Sling receives request
→ Resolves /content/site/en/home as resource
→ Reads jcr:content/sling:resourceType
→ Finds component script
→ Executes HTL/Sling Model
→ Returns HTML
```

---

## 12. What is `sling:resourceType`?

**Answer:**
`sling:resourceType` tells Sling which component should render a resource.

Example:

```txt
sling:resourceType = "myproject/components/content/teaser"
```

Sling then looks for rendering scripts under:

```txt
/apps/myproject/components/content/teaser
```

---

## 13. What is `sling:resourceSuperType`?

**Answer:**
It allows one component to inherit behavior from another component.

Example:

```txt
sling:resourceSuperType = "core/wcm/components/teaser/v2/teaser"
```

This is commonly used to create **proxy components** based on AEM Core Components.

---

## 14. What is the difference between resource type and resource super type?

| Concept                   | Meaning                                               |
| ------------------------- | ----------------------------------------------------- |
| `sling:resourceType`      | The actual component used to render content           |
| `sling:resourceSuperType` | The parent component from which behavior is inherited |

---

## 15. What are selectors in AEM URLs?

**Answer:**
Selectors are parts between the resource path and extension.

Example:

```txt
/content/site/en/home.model.json
```

Here:

```txt
selector = model
extension = json
```

Selectors are useful for alternate renderings such as JSON, print, AMP, API, or cached variations.

---

## 16. What is suffix in Sling?

**Answer:**
Suffix is extra path information after the extension.

Example:

```txt
/content/site/en/home.search.json/products/shoes
```

Here:

```txt
suffix = /products/shoes
```

It is often used in servlets to pass additional resource context.

---

## 17. What is the difference between selector, extension, and suffix?

| URL Part  | Example    | Purpose             |
| --------- | ---------- | ------------------- |
| Selector  | `.model`   | Rendering variation |
| Extension | `.json`    | Response format     |
| Suffix    | `/abc/xyz` | Extra path info     |

---

# 3. Components and Core Components

## 18. What is an AEM component?

**Answer:**
An AEM component is a reusable content block used by authors to build pages.

It usually contains:

```txt
cq:dialog
HTL file
Sling Model
clientlibs
cq:editConfig
policies
```

---

## 19. What are Core Components?

**Answer:**
Core Components are Adobe’s production-ready reusable components such as Title, Text, Image, Teaser, Navigation, Carousel, Breadcrumb, Tabs, Accordion, and Content Fragment components. They are designed for extensibility, accessibility, responsive behavior, and JSON export. Adobe recommends customizing them through proxy components rather than modifying product code. ([Experience League][3])

---

## 20. Why extend Core Components?

**Answer:**
Because they already provide:

* Accessibility
* Responsive design
* JSON export
* Style System support
* Adobe-tested authoring behavior
* Upgrade compatibility
* Less custom code

---

## 21. What is a proxy component?

**Answer:**
A project-specific component that points to a Core Component using `sling:resourceSuperType`.

Example:

```txt
/apps/myproject/components/content/teaser
  sling:resourceSuperType = core/wcm/components/teaser/v2/teaser
```

This lets you customize dialogs, styles, HTL, or Sling Models while preserving Core Component behavior.

---

## 22. What is component policy?

**Answer:**
A policy controls what authors can configure for a component in editable templates.

Examples:

* Allowed image widths
* Allowed heading levels
* Allowed styles
* Allowed child components
* RTE plugins
* Design-level restrictions

---

## 23. What is Style System?

**Answer:**
The Style System allows template authors to define style options for components. Authors can then select predefined styles from the component toolbar.

Example styles:

```txt
Primary button
Secondary button
Dark background
Two-column variant
```

---

# 4. Dialogs and Granite UI

## 24. What is `cq:dialog`?

**Answer:**
`cq:dialog` defines the Touch UI authoring dialog for a component. It stores fields that authors use to enter component content.

Example fields:

```txt
title
description
image
ctaLabel
ctaLink
```

---

## 25. What is the difference between dialog and design dialog?

| Dialog                    | Design Dialog                              |
| ------------------------- | ------------------------------------------ |
| Author enters content     | Template/admin controls component behavior |
| Stored under page content | Stored under policies/design               |
| Example: title, image     | Example: allowed heading levels            |

In editable templates, design dialog usage is mostly replaced by **policies**.

---

## 26. What is multifield?

**Answer:**
Multifield allows authors to add repeated values.

Example use cases:

* CTA links
* Cards
* Carousel slides
* Navigation links
* FAQ items

---

## 27. What is composite multifield?

**Answer:**
Composite multifield stores each item as a child node with multiple properties.

Example:

```txt
items
  item0
    title = "Card 1"
    link = "/content/site/page1"
  item1
    title = "Card 2"
    link = "/content/site/page2"
```

This is better than storing JSON/string arrays because it maps cleanly to Sling Models.

---

## 28. How do you dynamically populate a dropdown?

**Answer:**
Use a Granite UI datasource servlet.

Flow:

```txt
Dialog dropdown
→ datasource node
→ Sling servlet
→ returns synthetic resources
→ dropdown displays dynamic options
```

---

# 5. HTL / Sightly

## 29. What is HTL?

**Answer:**
HTL, HTML Template Language, is AEM’s recommended server-side templating language. It is safer than JSP because it provides context-aware escaping and keeps business logic out of markup.

---

## 30. Why is HTL preferred over JSP?

**Answer:**

| HTL                           | JSP                         |
| ----------------------------- | --------------------------- |
| Safer by default              | More error-prone            |
| Context-aware escaping        | Manual escaping needed      |
| Cleaner markup                | Java code can mix with HTML |
| Better separation of concerns | Logic often leaks into view |

---

## 31. What is `data-sly-use`?

**Answer:**
It is used to instantiate a Sling Model or Use API object.

```html
<sly data-sly-use.model="com.myproject.core.models.TeaserModel">
  <h2>${model.title}</h2>
</sly>
```

---

## 32. What is `data-sly-test`?

**Answer:**
Used for conditional rendering.

```html
<h2 data-sly-test="${model.title}">
  ${model.title}
</h2>
```

---

## 33. What is `data-sly-list`?

**Answer:**
Used to iterate over collections.

```html
<ul data-sly-list.item="${model.links}">
  <li>${item.label}</li>
</ul>
```

---

## 34. What is `data-sly-resource`?

**Answer:**
Used to include/render another resource or component.

```html
<sly data-sly-resource="${'image' @ resourceType='myproject/components/image'}" />
```

---

## 35. What is the difference between `data-sly-include` and `data-sly-resource`?

| Feature               | `data-sly-include`        | `data-sly-resource`  |
| --------------------- | ------------------------- | -------------------- |
| Includes              | Script/file               | Resource/component   |
| Uses Sling resolution | No                        | Yes                  |
| Best for              | Static template fragments | Rendering components |

---

## 36. What is context-aware escaping in HTL?

**Answer:**
HTL automatically escapes output based on context: HTML, attribute, URI, script string, style, etc.

Example:

```html
<a href="${model.link @ context='uri'}">
  ${model.title @ context='text'}
</a>
```

---

# 6. Sling Models

## 37. What is a Sling Model?

**Answer:**
A Sling Model is a Java POJO used to map AEM resources/request data to Java objects using annotations. It is commonly used to prepare component data for HTL or JSON export. Apache Sling describes Sling Models as POJOs mapped from Sling objects like resources or requests, often with OSGi service injection. ([sling.apache.org][4])

---

## 38. Why use Sling Models?

**Answer:**

* Keeps business logic out of HTL
* Provides clean Java objects
* Supports dependency injection
* Easy to unit test
* Can export JSON
* Works with Core Components and SPA/headless use cases

---

## 39. Resource adaptable vs request adaptable?

| Adaptable                 | Use Case                                                            |
| ------------------------- | ------------------------------------------------------------------- |
| `Resource`                | Component content only                                              |
| `SlingHttpServletRequest` | Need request, selectors, request attributes, WCM mode, current page |

---

## 40. What is `@ValueMapValue`?

**Answer:**
It injects a property from the resource’s value map.

```java
@ValueMapValue
private String title;
```

---

## 41. What is `@ChildResource`?

**Answer:**
It injects child resources, often used for multifields.

```java
@ChildResource
private List<LinkItem> links;
```

---

## 42. What is `@OSGiService`?

**Answer:**
It injects an OSGi service into a Sling Model.

```java
@OSGiService
private SearchService searchService;
```

---

## 43. What is `@PostConstruct`?

**Answer:**
A method annotated with `@PostConstruct` runs after all injections are complete.

```java
@PostConstruct
protected void init() {
    title = StringUtils.defaultIfBlank(title, "Default Title");
}
```

---

## 44. How do you expose Sling Model as JSON?

**Answer:**
Use Sling Model Exporter.

Adobe documents Sling Model Exporter as a way to serialize Sling Models into JSON, commonly used for components and SPA/headless scenarios. ([Experience League][5])

Example:

```java
@Model(
    adaptables = SlingHttpServletRequest.class,
    adapters = ComponentExporter.class,
    resourceType = "myproject/components/content/teaser"
)
@Exporter(name = "jackson", extensions = "json")
public class TeaserModel implements ComponentExporter {

    @ValueMapValue
    private String title;

    public String getTitle() {
        return title;
    }

    @Override
    public String getExportedType() {
        return "myproject/components/content/teaser";
    }
}
```

URL:

```txt
/content/site/en/home/jcr:content/root/teaser.model.json
```

---

# 7. Sling Model Coding Solution

## 45. Write a Sling Model for title, description, image, and CTA.

```java
package com.myproject.core.models;

import javax.annotation.PostConstruct;

import org.apache.commons.lang3.StringUtils;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;

@Model(
    adaptables = Resource.class,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class TeaserModel {

    @ValueMapValue
    private String title;

    @ValueMapValue
    private String description;

    @ValueMapValue
    private String imagePath;

    @ValueMapValue
    private String ctaLabel;

    @ValueMapValue
    private String ctaLink;

    private boolean hasCta;

    @PostConstruct
    protected void init() {
        hasCta = StringUtils.isNotBlank(ctaLabel) && StringUtils.isNotBlank(ctaLink);
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getImagePath() {
        return imagePath;
    }

    public String getCtaLabel() {
        return ctaLabel;
    }

    public String getCtaLink() {
        return ctaLink;
    }

    public boolean isHasCta() {
        return hasCta;
    }
}
```

HTL:

```html
<sly data-sly-use.model="com.myproject.core.models.TeaserModel" />

<div class="teaser">
  <img data-sly-test="${model.imagePath}" src="${model.imagePath @ context='uri'}" alt="${model.title}" />

  <h2 data-sly-test="${model.title}">
    ${model.title}
  </h2>

  <p data-sly-test="${model.description}">
    ${model.description}
  </p>

  <a data-sly-test="${model.hasCta}" href="${model.ctaLink @ context='uri'}">
    ${model.ctaLabel}
  </a>
</div>
```

---

# 8. OSGi

## 46. What is an OSGi bundle?

**Answer:**
A bundle is a modular Java archive deployed into AEM. It contains Java classes, services, dependencies, and metadata.

---

## 47. What is an OSGi service?

**Answer:**
An OSGi service is a Java object registered in the OSGi service registry and consumed by other components.

---

## 48. What is `@Component`?

**Answer:**
It registers a Java class as an OSGi component.

```java
@Component(service = MyService.class)
public class MyServiceImpl implements MyService {
}
```

---

## 49. What is `@Reference`?

**Answer:**
It injects another OSGi service.

```java
@Reference
private ResourceResolverFactory resolverFactory;
```

---

## 50. What is `@Activate`?

**Answer:**
Runs when the OSGi component is activated.

```java
@Activate
protected void activate(Config config) {
    this.apiUrl = config.apiUrl();
}
```

---

## 51. What is `@Modified`?

**Answer:**
Runs when OSGi configuration changes.

---

## 52. What is `@Deactivate`?

**Answer:**
Runs when component is stopped or bundle is deactivated.

---

## 53. What is `@Designate`?

**Answer:**
Connects an OSGi component with an OSGi configuration interface.

---

## 54. What is factory configuration?

**Answer:**
Factory configuration allows multiple configuration instances for one service type.

Example use cases:

* Multiple API endpoints
* Multiple brand configs
* Multiple country configs

---

# 9. OSGi Coding Solution

## 55. Write an OSGi service with configurable API URL.

```java
package com.myproject.core.services;

public interface ExternalApiService {
    String getApiUrl();
}
```

```java
package com.myproject.core.services.impl;

import com.myproject.core.services.ExternalApiService;

import org.osgi.service.component.annotations.Activate;
import org.osgi.service.component.annotations.Component;
import org.osgi.service.metatype.annotations.AttributeDefinition;
import org.osgi.service.metatype.annotations.Designate;
import org.osgi.service.metatype.annotations.ObjectClassDefinition;

@Component(service = ExternalApiService.class, immediate = true)
@Designate(ocd = ExternalApiServiceImpl.Config.class)
public class ExternalApiServiceImpl implements ExternalApiService {

    private String apiUrl;

    @ObjectClassDefinition(
        name = "External API Service Configuration",
        description = "Configuration for external API integration"
    )
    public @interface Config {
        @AttributeDefinition(name = "API URL")
        String api_url() default "https://api.example.com";
    }

    @Activate
    protected void activate(Config config) {
        this.apiUrl = config.api_url();
    }

    @Override
    public String getApiUrl() {
        return apiUrl;
    }
}
```

---

# 10. ResourceResolver and Service Users

## 56. What is ResourceResolver?

**Answer:**
ResourceResolver is Sling’s API for reading and modifying repository resources.

Example:

```java
Resource resource = resourceResolver.getResource("/content/site/en");
```

---

## 57. Why should admin sessions not be used?

**Answer:**
Admin sessions provide excessive privileges and are a security risk. Instead, use service users with least-required permissions.

---

## 58. How do you get service ResourceResolver?

```java
Map<String, Object> params = new HashMap<>();
params.put(ResourceResolverFactory.SUBSERVICE, "my-service-user");

try (ResourceResolver resolver = resolverFactory.getServiceResourceResolver(params)) {
    Resource resource = resolver.getResource("/content/site");
}
```

---

## 59. Why must ResourceResolver be closed?

**Answer:**
Unclosed ResourceResolver instances cause session leaks, memory issues, and repository pressure.

Correct:

```java
try (ResourceResolver resolver = resolverFactory.getServiceResourceResolver(params)) {
    // use resolver
}
```

Incorrect:

```java
ResourceResolver resolver = resolverFactory.getServiceResourceResolver(params);
// no close
```

---

# 11. Servlets

## 60. What is a Sling Servlet?

**Answer:**
A Sling Servlet handles HTTP requests in AEM. It can be registered by path or resource type.

Preferred registration:

```txt
resourceType + selector + extension + method
```

Less preferred:

```txt
absolute path
```

---

## 61. Why are path-based servlets discouraged?

**Answer:**
Because they are harder to secure, less resource-oriented, and often require Dispatcher exceptions.

Better:

```java
sling.servlet.resourceTypes = "myproject/components/page"
sling.servlet.selectors = "search"
sling.servlet.extensions = "json"
```

---

## 62. What is `SlingSafeMethodsServlet`?

**Answer:**
Use it for safe HTTP methods like GET and HEAD.

---

## 63. What is `SlingAllMethodsServlet`?

**Answer:**
Use it for GET, POST, PUT, DELETE, etc.

---

# 12. Servlet Coding Solution

## 64. Write a GET servlet returning child pages as JSON.

```java
package com.myproject.core.servlets;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import javax.servlet.Servlet;

import com.day.cq.wcm.api.Page;
import com.day.cq.wcm.api.PageManager;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.SlingHttpServletResponse;
import org.apache.sling.api.resource.ResourceResolver;
import org.apache.sling.api.servlets.SlingSafeMethodsServlet;
import org.osgi.service.component.annotations.Component;

@Component(
    service = Servlet.class,
    property = {
        "sling.servlet.resourceTypes=myproject/components/page",
        "sling.servlet.selectors=children",
        "sling.servlet.extensions=json",
        "sling.servlet.methods=GET"
    }
)
public class ChildPagesServlet extends SlingSafeMethodsServlet {

    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    protected void doGet(
        SlingHttpServletRequest request,
        SlingHttpServletResponse response
    ) throws IOException {

        response.setContentType("application/json");

        ResourceResolver resolver = request.getResourceResolver();
        PageManager pageManager = resolver.adaptTo(PageManager.class);

        if (pageManager == null) {
            response.setStatus(500);
            mapper.writeValue(response.getWriter(), "PageManager unavailable");
            return;
        }

        Page currentPage = pageManager.getContainingPage(request.getResource());

        if (currentPage == null) {
            response.setStatus(404);
            mapper.writeValue(response.getWriter(), "Page not found");
            return;
        }

        List<PageDto> pages = new ArrayList<>();

        currentPage.listChildren().forEachRemaining(child -> {
            pages.add(new PageDto(child.getTitle(), child.getPath()));
        });

        mapper.writeValue(response.getWriter(), pages);
    }

    static class PageDto {
        public String title;
        public String path;

        PageDto(String title, String path) {
            this.title = title;
            this.path = path;
        }
    }
}
```

Request:

```txt
/content/site/en/home.children.json
```

---

# 13. QueryBuilder

## 65. What is QueryBuilder?

**Answer:**
QueryBuilder is an AEM API used to build repository queries using predicates.

Common predicates:

```txt
path
type
property
fulltext
orderby
p.limit
p.offset
```

---

## 66. QueryBuilder vs SQL2?

| QueryBuilder            | SQL2                     |
| ----------------------- | ------------------------ |
| Predicate-based         | SQL-like syntax          |
| Easy for AEM developers | More JCR-standard        |
| Common in AEM code      | Good for complex queries |
| Easier pagination       | More control             |

---

## 67. What is traversal?

**Answer:**
Traversal happens when Oak scans many nodes because no suitable index is available. It is dangerous because it can slow down AEM badly.

---

## 68. How do you avoid traversal?

**Answer:**

* Use proper Oak indexes
* Restrict query path
* Restrict node type
* Avoid broad fulltext queries
* Use pagination
* Use query explain tools
* Avoid querying under `/content` without limits

---

# 14. QueryBuilder Coding Solution

## 69. Find pages under path by template.

```java
Map<String, String> predicates = new HashMap<>();
predicates.put("path", "/content/my-site");
predicates.put("type", "cq:Page");
predicates.put("property", "jcr:content/cq:template");
predicates.put("property.value", "/conf/my-site/settings/wcm/templates/article-page");
predicates.put("p.limit", "20");

Query query = queryBuilder.createQuery(
    PredicateGroup.create(predicates),
    resourceResolver.adaptTo(Session.class)
);

SearchResult result = query.getResult();

for (Hit hit : result.getHits()) {
    String path = hit.getPath();
}
```

---

## 70. Find components by resource type.

```java
Map<String, String> predicates = new HashMap<>();
predicates.put("path", "/content/my-site");
predicates.put("property", "sling:resourceType");
predicates.put("property.value", "myproject/components/content/teaser");
predicates.put("p.limit", "-1");
```

---

# 15. Editable Templates

## 71. What are editable templates?

**Answer:**
Editable templates allow template authors to create and manage templates from the AEM UI without code deployments for every template change.

They are stored under:

```txt
/conf/project/settings/wcm/templates
```

---

## 72. Static template vs editable template?

| Static Template      | Editable Template           |
| -------------------- | --------------------------- |
| Developer-controlled | Template-author controlled  |
| Stored under `/apps` | Stored under `/conf`        |
| Less flexible        | More flexible               |
| Older approach       | Modern recommended approach |

---

## 73. What is template structure?

**Answer:**
Structure contains locked layout/components that authors cannot remove from pages created using the template.

---

## 74. What is initial content?

**Answer:**
Initial content is copied to a page when the page is created. Authors can edit or remove it later.

---

## 75. What are policies?

**Answer:**
Policies define allowed component behavior and design settings.

Example:

```txt
Allowed components
Allowed heading levels
Image widths
RTE plugins
Style System options
```

---

# 16. Clientlibs

## 76. What are clientlibs?

**Answer:**
Clientlibs are AEM’s way of managing CSS and JavaScript.

They are stored as:

```txt
cq:ClientLibraryFolder
```

Common properties:

```txt
categories
dependencies
embed
allowProxy
```

---

## 77. What is `categories`?

**Answer:**
A unique name used to include a clientlib.

Example:

```txt
myproject.site
myproject.components.teaser
```

HTL:

```html
<sly data-sly-use.clientlib="/libs/granite/sightly/templates/clientlib.html" />
<sly data-sly-call="${clientlib.all @ categories='myproject.site'}" />
```

---

## 78. What is `allowProxy`?

**Answer:**
`allowProxy=true` allows clientlibs under `/apps` to be served through `/etc.clientlibs`.

Example:

```txt
/etc.clientlibs/myproject/clientlibs/site.css
```

This is safer than exposing `/apps`.

---

## 79. `dependencies` vs `embed`

| Property       | Meaning                                                  |
| -------------- | -------------------------------------------------------- |
| `dependencies` | Loads another clientlib separately                       |
| `embed`        | Includes another clientlib inside current generated file |

---

# 17. Dispatcher and Caching

## 80. What are Dispatcher responsibilities?

**Answer:**

1. Cache HTML/assets/clientlibs/API responses
2. Filter malicious or unwanted requests
3. Load-balance across publish instances
4. Invalidate cache after activation
5. Improve performance and protect Publish

---

## 81. What is `.stat` file?

**Answer:**
`.stat` files are used by Dispatcher to determine whether cached files are stale after activation/invalidation.

---

## 82. What is `statfileslevel`?

**Answer:**
It controls how deep `.stat` files are created in the cache hierarchy.

Example:

```txt
/statfileslevel "2"
```

For:

```txt
/content/site/en/page.html
```

Dispatcher may create stat files at certain folder levels, allowing partial invalidation.

---

## 83. Why are query parameters usually not cached?

**Answer:**
Because query params can create infinite cache variations and security risks.

Example:

```txt
/page.html?a=1
/page.html?a=2
/page.html?random=xyz
```

Use selectors instead for cacheable variations:

```txt
/page.mobile.html
/page.desktop.html
```

---

## 84. What is `/ignoreUrlParams`?

**Answer:**
Dispatcher config that allows specific query params to be ignored for caching.

Example use:

```txt
utm_source
utm_medium
utm_campaign
```

---

## 85. How do you make JSON cacheable?

**Answer:**

* Use GET
* Use selector-based URL
* Avoid authentication
* Avoid random query params
* Set proper cache headers
* Allow extension in Dispatcher rules
* Use persisted GraphQL queries for headless

Example:

```txt
/content/site/en/home.model.json
/graphql/execute.json/project/query-name
```

---

## 86. Browser cache vs Dispatcher cache vs CDN cache?

| Cache      | Location        | Purpose                       |
| ---------- | --------------- | ----------------------------- |
| Browser    | User device     | Avoid repeat downloads        |
| Dispatcher | Apache/AEM edge | Reduce Publish hits           |
| CDN        | Global edge     | Reduce origin/Dispatcher hits |

---

# 18. Dispatcher Security Rules

## 87. What paths should usually be blocked from public access?

```txt
/apps
/libs
/home
/system
/crx
/bin/querybuilder
/etc/replication
/etc/workflow
/conf unless required
/var unless required
```

---

## 88. Why block `/bin`?

**Answer:**
Many custom servlets are registered under `/bin`. If not carefully secured, `/bin` can expose sensitive APIs.

Better approach:

```txt
resourceType + selector + extension
```

---

## 89. How do you debug Dispatcher 403?

**Answer:**

Check:

1. Dispatcher filter rules
2. Apache rewrite rules
3. Allowed extensions
4. Allowed selectors
5. Request path
6. Dispatcher logs
7. Whether Publish itself works directly

---

## 90. How do you debug stale content?

**Answer:**

Check:

1. Was page activated?
2. Did flush agent run?
3. Was `.stat` file touched?
4. Is CDN still caching?
5. Browser cache?
6. Is page cached under another URL?
7. Are query params/selectors involved?

---

# 19. Replication and Publishing

## 91. What is replication?

**Answer:**
Replication moves content from Author to Publish.

---

## 92. What is activation?

**Answer:**
Publishing content from Author to Publish.

---

## 93. What is deactivation?

**Answer:**
Removing/unpublishing content from Publish.

---

## 94. What is replication agent?

**Answer:**
A configuration that sends content from Author to Publish or triggers Dispatcher flush.

---

## 95. What is Dispatcher flush agent?

**Answer:**
A replication agent that invalidates Dispatcher cache when content is activated or deactivated.

---

## 96. How do you replicate programmatically?

```java
@Reference
private Replicator replicator;

public void activatePage(Session session, String path) throws ReplicationException {
    replicator.replicate(session, ReplicationActionType.ACTIVATE, path);
}
```

---

# 20. Workflows

## 97. What is an AEM workflow?

**Answer:**
A workflow is a sequence of steps used to automate content approval, asset processing, publication, review, or custom business logic.

---

## 98. Workflow model vs workflow instance?

| Concept           | Meaning                    |
| ----------------- | -------------------------- |
| Workflow model    | Template/definition        |
| Workflow instance | Running execution of model |

---

## 99. What is workflow payload?

**Answer:**
The content path being processed.

Example:

```txt
/content/site/en/article
/content/dam/site/image.jpg
```

---

## 100. What is workflow launcher?

**Answer:**
A launcher starts workflows automatically when repository events occur.

Example:

```txt
When asset is uploaded under /content/dam/site
→ start DAM Update Asset workflow
```

---

# 21. Workflow Coding Solution

## 101. Write custom workflow process step.

```java
package com.myproject.core.workflow;

import com.adobe.granite.workflow.WorkflowException;
import com.adobe.granite.workflow.WorkflowSession;
import com.adobe.granite.workflow.exec.WorkItem;
import com.adobe.granite.workflow.exec.WorkflowProcess;
import com.adobe.granite.workflow.metadata.MetaDataMap;

import org.osgi.service.component.annotations.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component(
    service = WorkflowProcess.class,
    property = {
        "process.label=My Project - Validate Payload"
    }
)
public class ValidatePayloadProcess implements WorkflowProcess {

    private static final Logger LOG = LoggerFactory.getLogger(ValidatePayloadProcess.class);

    @Override
    public void execute(
        WorkItem item,
        WorkflowSession session,
        MetaDataMap args
    ) throws WorkflowException {

        String payloadPath = item.getWorkflowData().getPayload().toString();

        if (payloadPath == null || payloadPath.isBlank()) {
            throw new WorkflowException("Payload path is missing");
        }

        LOG.info("Processing workflow payload: {}", payloadPath);
    }
}
```

---

# 22. Assets / DAM

## 102. What is DAM?

**Answer:**
DAM stands for Digital Asset Management. In AEM, DAM stores and manages images, videos, documents, metadata, renditions, and asset workflows.

---

## 103. What is asset rendition?

**Answer:**
A rendition is a generated version of an asset.

Example:

```txt
Original image
Thumbnail
Web rendition
Smart crop rendition
Dynamic Media rendition
```

---

## 104. What happens when an asset is uploaded?

**Answer:**

Typical flow:

```txt
Asset uploaded
→ Binary stored
→ Metadata extracted
→ Renditions generated
→ Workflows/Asset Compute run
→ Asset becomes searchable
```

---

## 105. What is asset metadata schema?

**Answer:**
It defines metadata fields shown to authors for assets.

Examples:

```txt
Title
Description
Copyright
Alt text
Campaign
Expiry date
```

---

# 23. Content Fragments and Experience Fragments

## 106. Content Fragment vs Experience Fragment?

| Content Fragment    | Experience Fragment             |
| ------------------- | ------------------------------- |
| Structured content  | Complete experience/layout      |
| No layout focus     | Contains components/layout      |
| Used for headless   | Used for reusable page sections |
| Exposed via GraphQL | Exported/reused in channels     |

---

## 107. What is Content Fragment Model?

**Answer:**
A schema that defines fields for Content Fragments.

Example Article model:

```txt
Title - text
Author - content reference
Publish Date - date
Hero Image - content reference
Body - rich text
Tags - enumeration/tags
```

---

## 108. What is AEM GraphQL?

**Answer:**
AEM GraphQL exposes Content Fragment data through GraphQL endpoints, commonly used for headless delivery to React, Next.js, mobile apps, and other channels.

---

## 109. What is persisted query?

**Answer:**
A saved GraphQL query stored in AEM. Instead of sending arbitrary GraphQL at runtime, the frontend calls a persisted query URL.

Benefits:

* Better security
* Better cacheability
* Better performance
* Easier CDN/Dispatcher caching
* Avoids exposing arbitrary query execution

Adobe documents Content Fragment GraphQL and persisted query usage as part of AEM headless delivery. ([Instagram][6])

---

## 110. When should you use GraphQL vs custom servlet?

| Use GraphQL           | Use Custom Servlet        |
| --------------------- | ------------------------- |
| Content Fragment data | Complex business logic    |
| Headless frontend     | Mixed page/component data |
| Structured content    | External API aggregation  |
| Cacheable reads       | POST/write operations     |

---

# 24. AEM Headless with Next.js / React

## 111. How do you integrate AEM with Next.js?

**Answer:**

Common approach:

```txt
AEM Content Fragments
→ GraphQL persisted queries
→ Next.js fetches content
→ Static generation / SSR / ISR
→ CDN caching
```

Architecture:

```txt
Author → Publish/Preview → Dispatcher/CDN → Next.js app
```

---

## 112. How do you handle preview?

**Answer:**

Use separate preview access:

```txt
AEM Author or Preview tier
→ Next.js preview mode
→ authenticated preview API
→ render unpublished content
```

---

## 113. How do you handle rich text from AEM in React?

**Answer:**

* Sanitize HTML
* Avoid blindly using `dangerouslySetInnerHTML`
* Normalize internal links
* Validate allowed tags
* Ensure headings are accessible
* Avoid wrapping headings incorrectly inside links/buttons
* Add external link handling

---

## 114. How do you cache AEM GraphQL in frontend?

**Answer:**

Use:

* Persisted queries
* CDN cache
* Dispatcher cache
* Next.js ISR
* Stable query URLs
* Avoid random query params

---

# 25. AEM Cloud Service

## 115. What is AEM as a Cloud Service?

**Answer:**
AEM as a Cloud Service is Adobe’s cloud-native AEM offering with automated scaling, Cloud Manager CI/CD, immutable infrastructure principles, integrated CDN/Dispatcher delivery patterns, and cloud-specific development/deployment constraints. Adobe positions Cloud Manager as the central entry point for provisioning environments and running CI/CD pipelines. ([Experience League][1])

---

## 116. AEM 6.5 vs AEM Cloud Service?

| AEM 6.5                      | AEM Cloud Service                  |
| ---------------------------- | ---------------------------------- |
| Customer/AMS/on-prem managed | Adobe cloud-managed                |
| Traditional deployments      | Cloud Manager pipelines            |
| More direct server access    | Restricted direct access           |
| Classic replication common   | Cloud-native distribution patterns |
| Custom maintenance needed    | Adobe-managed updates              |
| More mutable runtime         | More immutable code/runtime model  |

---

## 117. What is Cloud Manager?

**Answer:**
Cloud Manager is Adobe’s CI/CD and environment management system for AEM Cloud Service. It provides pipelines, quality gates, deployment automation, code scanning, environment creation, and access to Adobe-managed Git repositories. ([Experience League][7])

---

## 118. What is RDE?

**Answer:**
RDE means Rapid Development Environment. It is used for faster development and testing in AEM Cloud Service without waiting for full pipeline deployments.

---

## 119. Why are direct production package installs restricted in AEM Cloud?

**Answer:**
Because Cloud Service follows controlled, pipeline-based deployments to ensure stability, repeatability, code quality, and immutable infrastructure.

---

## 120. What is AEM SDK?

**Answer:**
A local development SDK used to run AEM Cloud-compatible Author/Publish locally.

---

# 26. Security

## 121. What are common AEM security concerns?

**Answer:**

* Exposed `/system/console`
* Exposed `/crx/de`
* Open `/bin` servlets
* Anonymous access to sensitive content
* XSS in HTL/JSON/RTE
* CSRF issues
* CORS misconfiguration
* Admin session usage
* Over-permissive service users
* Dispatcher filter gaps
* Secrets in code

---

## 122. What is CSRF protection?

**Answer:**
CSRF protection prevents unauthorized state-changing requests from malicious sites. For POST requests, AEM may require valid CSRF tokens.

---

## 123. What is Referrer Filter?

**Answer:**
The Referrer Filter validates HTTP referrer headers for security, especially for POST requests.

---

## 124. What is CORS?

**Answer:**
CORS controls which external origins can access AEM APIs from browsers.

For headless React/Next.js apps, configure CORS carefully:

```txt
Allowed origins
Allowed methods
Allowed headers
Credentials policy
```

---

## 125. How do you prevent XSS in AEM?

**Answer:**

* Use HTL context-aware escaping
* Avoid unsafe `context='unsafe'`
* Sanitize rich text
* Use XSSAPI where needed
* Validate user input
* Escape JSON output
* Avoid rendering raw author input in scripts

---

# 27. MSM and Localization

## 126. What is MSM?

**Answer:**
MSM, Multi Site Manager, manages relationships between source content and live copies for multi-country/multi-language sites.

---

## 127. What is blueprint?

**Answer:**
The source site or master content used to create live copies.

---

## 128. What is live copy?

**Answer:**
A site/page copied from a blueprint and linked through MSM inheritance.

---

## 129. What is rollout?

**Answer:**
Rollout pushes changes from blueprint to live copies.

---

## 130. What is cancelled inheritance?

**Answer:**
When a local live copy component/property stops inheriting changes from the blueprint.

---

# 28. Testing

## 131. How do you unit test AEM code?

**Answer:**
Use:

```txt
JUnit 5
Mockito
wcm.io AEM Mocks
Sling Mocks
AemContext
```

---

## 132. What is AemContext?

**Answer:**
AemContext is a testing utility from wcm.io that mocks AEM repository, resources, pages, services, and Sling context.

---

## 133. Sling Model unit test example

```java
@ExtendWith(AemContextExtension.class)
class TeaserModelTest {

    private final AemContext context = new AemContext();

    @BeforeEach
    void setUp() {
        context.addModelsForClasses(TeaserModel.class);
        context.load().json("/teaser.json", "/content/test");
    }

    @Test
    void shouldReturnTitle() {
        Resource resource = context.resourceResolver().getResource("/content/test/teaser");
        TeaserModel model = resource.adaptTo(TeaserModel.class);

        assertEquals("Test Title", model.getTitle());
    }
}
```

---

# 29. Performance

## 134. What are common AEM performance issues?

**Answer:**

* Poor Dispatcher cache ratio
* Uncached pages
* Expensive queries
* Query traversal
* Large component trees
* Too many includes
* Heavy workflows
* Large DAM folders
* Large clientlibs
* External API calls during rendering
* Unclosed ResourceResolvers
* Over-personalization

---

## 135. How do you improve AEM performance?

**Answer:**

* Cache pages at Dispatcher/CDN
* Use proper Oak indexes
* Avoid runtime heavy queries
* Use Core Components
* Optimize clientlibs
* Lazy-load images
* Avoid external API calls during page render
* Cache service results
* Use asynchronous processing
* Monitor logs, slow requests, thread dumps

---

## 136. How do you debug slow pages?

**Answer:**

Check:

```txt
request.log
error.log
Request Progress Tracker
Slow queries
Component rendering time
Dispatcher cache miss
External API calls
Thread dumps
Heap usage
Client-side bundle size
```

---

# 30. AEM Troubleshooting Scenarios

## 137. Page works on Author but 404 on Publish. What do you check?

**Answer:**

1. Is page published?
2. Are parent pages published?
3. Is template/component code deployed to Publish?
4. Are assets/references published?
5. Dispatcher cache/rules?
6. Permissions on Publish?
7. Vanity/redirect rules?
8. Error logs on Publish

---

## 138. Component visible in CRX but not on page. What do you check?

**Answer:**

1. `sling:resourceType`
2. Component path under `/apps`
3. HTL filename
4. Sling Model errors
5. Allowed components policy
6. Template restrictions
7. Component group
8. Author mode errors
9. Browser console
10. Error logs

---

## 139. Sling Model returns null. What do you check?

**Answer:**

1. Correct adaptable?
2. Model package exported?
3. Model class registered?
4. Correct `resourceType`?
5. Injection annotations correct?
6. Required fields missing?
7. `defaultInjectionStrategy`
8. `@PostConstruct` exception?
9. Bundle active?
10. Error logs

---

## 140. Dialog saves but value does not render. What do you check?

**Answer:**

1. Dialog field `name`
2. Stored property path in CRX
3. Sling Model property name
4. HTL getter name
5. Optional injection
6. Composite multifield structure
7. Correct component instance path
8. Browser cache/clientlib issue

---

## 141. Servlet gives 403 through Dispatcher. What do you check?

**Answer:**

1. Dispatcher filters
2. Apache rewrite rules
3. Allowed extension
4. Allowed selector
5. Method allowed?
6. CSRF token for POST?
7. Referrer Filter?
8. Authentication?
9. Direct Publish URL test

---

## 142. Replication queue stuck. What do you check?

**Answer:**

1. Agent enabled?
2. Publish reachable?
3. Credentials valid?
4. SSL/network issue?
5. Queue blocked by one item?
6. Large package/page?
7. Replication logs
8. Disk space
9. Publish health

---

## 143. Workflow keeps triggering repeatedly. What do you check?

**Answer:**

1. Launcher path too broad
2. Event type too broad
3. Workflow modifies same payload
4. Missing exclude conditions
5. Workflow updates metadata causing retrigger
6. Use transient workflow if history not needed
7. Add path/property conditions

---

## 144. Query traversal warning appears. What do you do?

**Answer:**

1. Capture query
2. Run explain query
3. Check existing indexes
4. Add path/type/property restrictions
5. Create/update Oak index
6. Add pagination
7. Avoid broad fulltext
8. Validate in lower environment

---

## 145. Old content still appears after publishing. What do you check?

**Answer:**

1. Was activation successful?
2. Was Dispatcher flushed?
3. CDN cache?
4. Browser cache?
5. `.stat` file touched?
6. Page cached under another selector/query?
7. Is content coming from Experience Fragment/Content Fragment not published?

---

# 31. Coding: Composite Multifield Sling Model

## 146. Model for composite multifield links

Repository:

```txt
links
  item0
    label = "Home"
    url = "/content/site/en"
  item1
    label = "Contact"
    url = "/content/site/en/contact"
```

Parent model:

```java
@Model(
    adaptables = Resource.class,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class LinkListModel {

    @ChildResource(name = "links")
    private List<LinkItemModel> links;

    public List<LinkItemModel> getLinks() {
        return links == null ? Collections.emptyList() : links;
    }
}
```

Child model:

```java
@Model(
    adaptables = Resource.class,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class LinkItemModel {

    @ValueMapValue
    private String label;

    @ValueMapValue
    private String url;

    public String getLabel() {
        return label;
    }

    public String getUrl() {
        return url;
    }
}
```

HTL:

```html
<ul data-sly-use.model="com.myproject.core.models.LinkListModel"
    data-sly-list.item="${model.links}">
  <li>
    <a href="${item.url @ context='uri'}">${item.label}</a>
  </li>
</ul>
```

---

# 32. Coding: Core Component Delegation

## 147. Extend Core Teaser Sling Model

```java
@Model(
    adaptables = SlingHttpServletRequest.class,
    adapters = Teaser.class,
    resourceType = "myproject/components/content/teaser",
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class CustomTeaserModel implements Teaser {

    @Self
    @Via(type = ResourceSuperType.class)
    private Teaser delegate;

    @ValueMapValue
    private String eyebrow;

    public String getEyebrow() {
        return eyebrow;
    }

    @Override
    public String getTitle() {
        return delegate.getTitle();
    }

    @Override
    public String getDescription() {
        return delegate.getDescription();
    }

    @Override
    public String getLinkURL() {
        return delegate.getLinkURL();
    }

    @Override
    public String getExportedType() {
        return "myproject/components/content/teaser";
    }
}
```

---

# 33. Coding: External API Service with Timeout

## 148. External API call service

```java
@Component(service = WeatherService.class)
public class WeatherServiceImpl implements WeatherService {

    private final CloseableHttpClient httpClient = HttpClients.custom()
        .setDefaultRequestConfig(RequestConfig.custom()
            .setConnectTimeout(3000)
            .setSocketTimeout(5000)
            .build())
        .build();

    @Override
    public String getWeather(String city) throws IOException {
        HttpGet request = new HttpGet("https://api.example.com/weather?city=" + URLEncoder.encode(city, StandardCharsets.UTF_8));

        try (CloseableHttpResponse response = httpClient.execute(request)) {
            int status = response.getStatusLine().getStatusCode();

            if (status >= 400) {
                throw new IOException("API failed with status: " + status);
            }

            return EntityUtils.toString(response.getEntity(), StandardCharsets.UTF_8);
        }
    }
}
```

Best practices:

```txt
Use timeouts
Use retries carefully
Use circuit breaker if required
Do not call slow APIs during page rendering
Cache response if possible
Store API keys securely
```

---

# 34. Coding: Update Page Property

## 149. Update page property safely

```java
public void updatePageTitle(ResourceResolver resolver, String pagePath, String title) throws PersistenceException {
    Resource contentResource = resolver.getResource(pagePath + "/jcr:content");

    if (contentResource == null) {
        throw new IllegalArgumentException("Page content not found: " + pagePath);
    }

    ModifiableValueMap map = contentResource.adaptTo(ModifiableValueMap.class);

    if (map == null) {
        throw new IllegalStateException("Cannot modify resource: " + contentResource.getPath());
    }

    map.put("jcr:title", title);
    resolver.commit();
}
```

---

# 35. Coding: Read Asset Metadata

## 150. Read DAM asset metadata

```java
public Map<String, Object> getAssetMetadata(ResourceResolver resolver, String assetPath) {
    Resource assetResource = resolver.getResource(assetPath);

    if (assetResource == null) {
        return Collections.emptyMap();
    }

    Asset asset = assetResource.adaptTo(Asset.class);

    if (asset == null) {
        return Collections.emptyMap();
    }

    Resource metadataResource = assetResource.getChild("jcr:content/metadata");

    if (metadataResource == null) {
        return Collections.emptyMap();
    }

    return new HashMap<>(metadataResource.getValueMap());
}
```

---

# 36. Coding: Navigation Model

## 151. Build child page navigation

```java
@Model(
    adaptables = SlingHttpServletRequest.class,
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class NavigationModel {

    @ScriptVariable
    private Page currentPage;

    private List<NavItem> items;

    @PostConstruct
    protected void init() {
        items = new ArrayList<>();

        Page parent = currentPage.getAbsoluteParent(2);

        if (parent != null) {
            parent.listChildren().forEachRemaining(child -> {
                if (!child.isHideInNav()) {
                    items.add(new NavItem(child.getTitle(), child.getPath() + ".html"));
                }
            });
        }
    }

    public List<NavItem> getItems() {
        return items;
    }

    public static class NavItem {
        private final String title;
        private final String url;

        public NavItem(String title, String url) {
            this.title = title;
            this.url = url;
        }

        public String getTitle() {
            return title;
        }

        public String getUrl() {
            return url;
        }
    }
}
```

---

# 37. Coding: Related Articles by Tags

## 152. Related articles logic

```java
Map<String, String> predicates = new HashMap<>();
predicates.put("path", "/content/my-site");
predicates.put("type", "cq:Page");
predicates.put("property", "jcr:content/cq:tags");
predicates.put("property.value", "my-site:topics/aem");
predicates.put("p.limit", "5");
```

Improve by excluding current page:

```java
predicates.put("group.1_path", "/content/my-site");
predicates.put("group.2_property", "jcr:content/cq:tags");
```

---

# 38. Common Anti-Patterns

## 153. What are common AEM anti-patterns?

**Answer:**

* Modifying `/libs`
* Using admin sessions
* Path-based servlets for everything
* Business logic in HTL
* Huge dialogs with poor author UX
* Unclosed ResourceResolvers
* Runtime queries on every request
* No Dispatcher caching
* Overusing workflows
* Storing large JSON blobs in JCR
* Hardcoded environment URLs
* Hardcoded `/content` paths
* No service user permissions
* Ignoring accessibility
* Breaking Core Component upgrade path

---

# 39. Senior Architecture Answers

## 154. How would you design a multi-brand AEM platform?

**Answer:**

Use:

```txt
/apps/common
/apps/brand-a
/apps/brand-b

/conf/common
/conf/brand-a
/conf/brand-b

/content/brand-a
/content/brand-b
```

Design principles:

* Shared Core Component proxy library
* Brand-specific policies
* Brand-specific clientlibs
* Shared services
* Context-aware configuration
* MSM if content inheritance is needed
* Separate permissions per brand
* Dispatcher/CDN rules per domain

---

## 155. How would you design AEM with Next.js?

**Answer:**

Architecture:

```txt
AEM Author
→ AEM Preview/Publish
→ GraphQL persisted queries
→ Dispatcher/CDN
→ Next.js app
→ CDN/edge cache
```

Use:

* Content Fragment Models for structured content
* Persisted queries
* Preview mode for unpublished content
* ISR for published pages
* Rich text sanitization
* Link normalization
* Asset URL mapping
* Environment-specific AEM endpoints

---

## 156. How would you design caching for personalized content?

**Answer:**

Do not make the whole page uncacheable.

Better approach:

```txt
Cache full page shell
→ Keep personalized area dynamic
→ Use client-side API call / SDI / ESI
→ Cache common fragments separately
```

Options:

* Sling Dynamic Include
* Edge Side Includes
* Client-side personalization
* Adobe Target integration
* CDN edge logic

---

## 157. How would you design content migration?

**Answer:**

Steps:

1. Audit source content
2. Define target templates/components/models
3. Map old fields to new fields
4. Build migration scripts
5. Migrate assets first
6. Migrate pages/content fragments
7. Fix links/references
8. Validate authoring
9. Validate SEO redirects
10. Run performance checks
11. Plan delta migration
12. Freeze content before final cutover

---

# 40. Final High-Value Interview Questions with Answers

## 158. Explain full AEM request flow.

**Answer:**

```txt
User requests URL
→ CDN checks cache
→ Dispatcher checks cache/filter
→ AEM Publish receives request
→ Sling resolves resource
→ Resource has sling:resourceType
→ Sling finds component script
→ Sling Model prepares data
→ HTL renders HTML
→ Response returned
→ Dispatcher/CDN may cache
```

---

## 159. Explain full component rendering flow.

**Answer:**

```txt
Page contains component node
→ Component node has sling:resourceType
→ Sling resolves component path under /apps
→ HTL script executes
→ Sling Model adapts resource/request
→ Dialog values are injected
→ HTL outputs escaped HTML
```

---

## 160. Explain full publishing flow.

**Answer:**

```txt
Author activates page
→ Replication agent packages content
→ Sends to Publish
→ Publish stores content
→ Flush agent invalidates Dispatcher
→ CDN may also need purge/invalidation
→ End users receive updated content
```

---

## 161. Explain full asset upload flow.

**Answer:**

```txt
Author uploads asset
→ Binary stored
→ Metadata extracted
→ Renditions generated
→ Asset processing workflow/Asset Compute runs
→ Metadata indexed
→ Asset available for authoring/search
```

---

## 162. Explain full Content Fragment GraphQL flow.

**Answer:**

```txt
Create Content Fragment Model
→ Create Content Fragment
→ Configure GraphQL endpoint
→ Create persisted query
→ Frontend calls persisted query
→ Dispatcher/CDN caches response
→ React/Next.js renders content
```

---

# 41. AEM Interview Rapid Revision Answers

## 163. Best component approach?

Use Core Component proxy + Sling Model delegation + HTL customization + policies + Style System.

## 164. Best servlet registration?

Use resource type + selector + extension, not path-based servlet.

## 165. Best query approach?

Use QueryBuilder/SQL2 with path, type, indexed properties, pagination, and explain query validation.

## 166. Best caching approach?

Cache at CDN + Dispatcher + browser. Avoid dynamic page rendering for anonymous users.

## 167. Best AEM Cloud deployment?

Use Cloud Manager pipeline, validated dispatcher config, code quality gates, and immutable deployment practices.

## 168. Best headless approach?

Use Content Fragments + GraphQL persisted queries + CDN caching + frontend preview strategy.

## 169. Best security approach?

Least privilege service users, Dispatcher filters, CSRF/CORS/referrer configuration, HTL escaping, no admin sessions.

## 170. Best performance approach?

Cache aggressively, avoid runtime queries, optimize indexes, reduce clientlibs, lazy-load assets, avoid external API calls during rendering.

---

# 42. Most Important Coding Patterns to Remember

## Sling Model pattern

```java
@Model(adaptables = Resource.class, defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL)
public class MyModel {
    @ValueMapValue
    private String title;

    public String getTitle() {
        return title;
    }
}
```

## Request-based Sling Model pattern

```java
@Model(adaptables = SlingHttpServletRequest.class)
public class MyRequestModel {
    @Self
    private SlingHttpServletRequest request;
}
```

## Service resolver pattern

```java
try (ResourceResolver resolver = resolverFactory.getServiceResourceResolver(params)) {
    // work
}
```

## Servlet pattern

```java
@Component(
    service = Servlet.class,
    property = {
        "sling.servlet.resourceTypes=myproject/components/page",
        "sling.servlet.selectors=data",
        "sling.servlet.extensions=json",
        "sling.servlet.methods=GET"
    }
)
public class MyServlet extends SlingSafeMethodsServlet {
}
```

## OSGi config pattern

```java
@Component(service = MyService.class)
@Designate(ocd = MyServiceImpl.Config.class)
public class MyServiceImpl implements MyService {
}
```

## QueryBuilder pattern

```java
Map<String, String> predicates = new HashMap<>();
predicates.put("path", "/content/site");
predicates.put("type", "cq:Page");
predicates.put("p.limit", "10");
```

## HTL pattern

```html
<sly data-sly-use.model="com.myproject.core.models.MyModel" />
<h2 data-sly-test="${model.title}">${model.title}</h2>
```

---

# 43. Most Asked AEM Interview Topics Ranked

| Rank | Topic                       | Importance  |
| ---: | --------------------------- | ----------- |
|    1 | Sling Models                | Very High   |
|    2 | HTL                         | Very High   |
|    3 | Components/Core Components  | Very High   |
|    4 | OSGi services/configs       | Very High   |
|    5 | Dispatcher/cache/security   | Very High   |
|    6 | Sling servlets              | High        |
|    7 | JCR/Oak/QueryBuilder        | High        |
|    8 | Editable templates/policies | High        |
|    9 | AEM Cloud Service           | High        |
|   10 | Content Fragments/GraphQL   | High        |
|   11 | Workflows                   | Medium-High |
|   12 | Assets/DAM                  | Medium-High |
|   13 | MSM/localization            | Medium      |
|   14 | Testing/AEM Mocks           | Medium      |
|   15 | CI/CD/Cloud Manager         | Medium-High |

---

# 44. One-Line Answers for Fast Revision

1. **AEM** is Adobe’s enterprise CMS/DAM/headless experience platform.
2. **Sling** maps URLs to resources.
3. **JCR** stores content as nodes and properties.
4. **Oak** is the repository implementation.
5. **OSGi** manages modular Java services.
6. **Dispatcher** caches and filters requests.
7. **Author** creates content.
8. **Publish** serves content.
9. **Replication** moves content from Author to Publish.
10. **Flush agent** invalidates Dispatcher cache.
11. **HTL** renders safe server-side HTML.
12. **Sling Models** prepare backend data for HTL/JSON.
13. **Core Components** are Adobe’s reusable production components.
14. **Proxy components** extend Core Components safely.
15. **Editable templates** are author-configurable templates under `/conf`.
16. **Policies** define allowed component behavior.
17. **Clientlibs** manage CSS/JS.
18. **Content Fragments** are structured headless content.
19. **Experience Fragments** are reusable authored experiences.
20. **Persisted queries** make GraphQL secure and cacheable.
21. **Service users** replace admin sessions.
22. **Query traversal** means Oak is scanning too many nodes.
23. **Oak indexes** improve query performance.
24. **MSM** manages blueprint/live copy relationships.
25. **Cloud Manager** manages AEM Cloud CI/CD.
26. **RDE** is for faster cloud development.
27. **CSRF** protects unsafe requests.
28. **CORS** controls browser-based cross-origin access.
29. **Referrer Filter** protects against unwanted POST origins.
30. **Style System** lets authors choose predefined component styles.

[1]: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/overview/architecture?utm_source=chatgpt.com "Introduction to the Architecture of Adobe Experience Manager ..."
[2]: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/content-delivery/disp-overview?utm_source=chatgpt.com "Dispatcher in the Cloud | Adobe Experience Manager as a ..."
[3]: https://experienceleague.adobe.com/en/docs/experience-manager-core-components/using/developing/customizing?utm_source=chatgpt.com "Customizing Core Components | Adobe Experience Manager"
[4]: https://sling.apache.org/documentation/bundles/models.html?utm_source=chatgpt.com "Sling Models - Apache Sling"
[5]: https://experienceleague.adobe.com/en/docs/experience-manager-learn/foundation/development/understand-sling-model-exporter?utm_source=chatgpt.com "Understand Sling Model Exporter in AEM"
[6]: https://www.instagram.com/adobe/?hl=en&utm_source=chatgpt.com "Adobe (@adobe) · San Jose, CA"
[7]: https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/onboarding/concepts/cloud-manager-introduction?utm_source=chatgpt.com "Introduction to Cloud Manager - Experience League - Adobe"
