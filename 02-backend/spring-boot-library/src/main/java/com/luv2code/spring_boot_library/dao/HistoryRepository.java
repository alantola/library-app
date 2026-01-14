package com.luv2code.spring_boot_library.dao;

import com.luv2code.spring_boot_library.entity.History;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.RequestParam;

@RepositoryRestResource(path = "histories")
public interface HistoryRepository extends JpaRepository<History,Long> {
    @RestResource(path = "findBooksByUserEmail")
    Page<History> findByUserEmail(@RequestParam("email") String userEmail, Pageable pageable);
}
